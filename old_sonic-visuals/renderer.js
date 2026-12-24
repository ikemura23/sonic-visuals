const canvas = document.getElementById('c');
const notice = document.getElementById('notice');
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });

// ---- 音 ----
const N = 1024, ROWS = 8; // 波形の点数と、残像用に覚えておく本数
const ctx = new AudioContext();
const analyser = ctx.createAnalyser();
analyser.fftSize = 2048;
analyser.smoothingTimeConstant = 0.5;
const time = new Float32Array(analyser.fftSize);
const freq = new Uint8Array(analyser.frequencyBinCount);
const waves = new Float32Array(N * ROWS);
const audio = { bass: 0, mid: 0, high: 0, flow: 0, peak: 0.05 };
let demo = false, source;

const HELP = '音を取得できていません。システム設定 → プライバシーとセキュリティ →「画面収録とシステムオーディオ録音」で Sonic Visuals を許可してください。';

window.connectAudio = async () => {
  try {
    await ctx.resume();
    if (demo) { startDemo(); return true; }
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    const track = stream.getAudioTracks()[0];
    // 権限がないとエラーにならず、終了済みのトラックが返る
    if (!track || track.readyState === 'ended') {
      stream.getTracks().forEach((t) => t.stop());
      notice.textContent = HELP;
      return false;
    }
    stream.getVideoTracks().forEach((t) => { t.enabled = false; });
    track.onended = () => { notice.textContent = HELP; bridge.audioEnded(); };
    source?.disconnect();
    source = ctx.createMediaStreamSource(stream);
    source.connect(analyser);
    if (notice.textContent === HELP) notice.textContent = '';
    return true;
  } catch (e) {
    notice.textContent = `${HELP}（${e.name}: ${e.message}）`;
    return false;
  }
};

// 権限なしで見た目を確認するための仮の音（スピーカーには出さない）
function startDemo() {
  const beat = () => {
    const t = ctx.currentTime;
    const note = (type, f0, f1, vol, len) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + len);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g).connect(analyser);
      o.start(t); o.stop(t + len);
    };
    note('sine', 150, 45, 0.6, 0.35);
    const f = [220, 262, 330, 392][Math.floor(Math.random() * 4)];
    note('sawtooth', f, f, 0.2, 0.48);
    note('square', 5000, 4000, 0.05, 0.06);
  };
  beat();
  setInterval(beat, 500);
}

function band(lo, hi) {
  const hz = ctx.sampleRate / analyser.fftSize;
  const a = Math.max(1, Math.floor(lo / hz)), b = Math.max(a + 1, Math.ceil(hi / hz));
  let s = 0;
  for (let i = a; i < b; i++) s += freq[i];
  return s / (b - a) / 255;
}

let frame = 0;
function readAudio(dt) {
  analyser.getFloatTimeDomainData(time);
  analyser.getByteFrequencyData(freq);
  let peak = 0;
  for (const v of time) peak = Math.max(peak, Math.abs(v));
  // 音量の大小を自動でそろえる
  audio.peak = Math.max(peak, audio.peak * Math.exp(-dt / 6), 0.05);
  const follow = (key, v) => { // 立ち上がりは速く、戻りはゆっくり
    audio[key] += (v - audio[key]) * (1 - Math.exp(-dt * (v > audio[key] ? 40 : 6)));
  };
  follow('bass', Math.min(1, band(30, 150) ** 2 * 1.3));
  follow('mid', Math.min(1, band(200, 2000) ** 2 * 2));
  follow('high', Math.min(1, band(3000, 10000) ** 1.5 * 2));
  audio.flow += dt * (0.5 + audio.bass * 1.2 + audio.mid * 0.6);

  // 波形が横に暴れないよう、ゼロを上向きに横切る点から描く
  let start = 0;
  for (let i = 1; i < time.length - N; i++) if (time[i - 1] < 0 && time[i] >= 0) { start = i; break; }
  if (frame++ % 3 === 0) waves.copyWithin(N, 0, N * (ROWS - 1));
  for (let i = 0; i < N; i++) waves[i] = time[start + i] / audio.peak;
}

// ---- 描画 ----
const HEAD = `#version 300 es
precision highp float;
uniform vec2 uRes;      // 画面サイズ
uniform float uTime;    // 経過秒
uniform float uFlow;    // 音が大きいほど速く進む時間
uniform float uBass, uMid, uHigh; // 各音域の強さ 0〜1
uniform float uFade;
uniform sampler2D uWave; // 波形。縦方向は過去の波形
out vec4 outColor;
float wave(float x, float row) { return texture(uWave, vec2(x, (row + 0.5) / ${ROWS}.0)).r; }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; } return s; }
#line 1
`;
const TAIL = `
void main() {
  vec3 c = scene(gl_FragCoord.xy / uRes);
  c += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0; // 縞模様防止
  outColor = vec4(c * uFade, 1);
}`;

const programs = new Map();
let current, next, fade = 0;

function shader(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
function build(src) {
  const p = gl.createProgram();
  gl.attachShader(p, shader(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.0-1.0;gl_Position=vec4(p,0,1);}'));
  gl.attachShader(p, shader(gl.FRAGMENT_SHADER, HEAD + src + TAIL));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}

function setScene(name) {
  if (!programs.has(name)) {
    notice.textContent = `映像「${name}」はありません。使える名前: ${[...programs.keys()].join(', ')}`;
    setTimeout(() => { if (notice.textContent.startsWith('映像')) notice.textContent = ''; }, 5000);
    return;
  }
  if (name !== (next ?? current)) next = name;
}

gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

let last = performance.now();
function draw(now) {
  requestAnimationFrame(draw);
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  readAudio(dt);
  if (next) { // 一度暗くしてから切り替える
    fade -= dt * 3;
    if (fade <= 0) { current = next; next = undefined; fade = 0; document.title = current; }
  } else fade = Math.min(1, fade + dt * 1.5);
  if (!current) return;

  const w = innerWidth, h = innerHeight;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  gl.viewport(0, 0, w, h);
  const p = programs.get(current);
  gl.useProgram(p);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, N, ROWS, 0, gl.RED, gl.FLOAT, waves);
  const u = (n) => gl.getUniformLocation(p, n);
  gl.uniform2f(u('uRes'), w, h);
  gl.uniform1f(u('uTime'), now / 1000);
  gl.uniform1f(u('uFlow'), audio.flow);
  gl.uniform1f(u('uBass'), audio.bass);
  gl.uniform1f(u('uMid'), audio.mid);
  gl.uniform1f(u('uHigh'), audio.high);
  gl.uniform1f(u('uFade'), fade);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

bridge.onMessage(({ type, value }) => {
  if (type === 'scene') setScene(value);
  if (type === 'notice') notice.textContent = value;
  if (type === 'init') {
    demo = value.demo;
    for (const s of value.scenes) {
      try { programs.set(s.name, build(s.src)); } catch (e) { notice.textContent = `${s.name}.frag: ${e.message}`; }
    }
    next = programs.has('wave') ? 'wave' : programs.keys().next().value;
    requestAnimationFrame(draw);
  }
});
