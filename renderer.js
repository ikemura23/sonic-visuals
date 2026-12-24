const canvas = document.getElementById('c');
const notice = document.getElementById('notice');
const g = canvas.getContext('2d', { alpha: false });

// ---- 音 ----
const N = 1024, ROWS = 5; // 波形の点数と、残像用に覚えておく本数
const ctx = new AudioContext();
const analyser = ctx.createAnalyser();
analyser.fftSize = 2048;
analyser.smoothingTimeConstant = 0.5;
const time = new Float32Array(analyser.fftSize);
const freq = new Uint8Array(analyser.frequencyBinCount);
const waves = Array.from({ length: ROWS }, () => new Float32Array(N));
const audio = {
  bass: 0, mid: 0, high: 0, peak: 0.05,
  kick: 0, // /kick が届くと最大1まで跳ね、最小-1まで縮んで0に戻る
  moon: { grow: 1.5, shrink: 0.86, speed: 1 }, // 月の伸縮。/moon で変える
  // 波形。u は 0〜1、row は 0 が最新で、数が大きいほど古い
  wave(u, row = 0) {
    const w = waves[Math.min(ROWS - 1, Math.max(0, row | 0))], i = Math.min(N - 1, Math.max(0, u * (N - 1)));
    const k = Math.floor(i), f = i - k;
    return w[k] + (w[Math.min(N - 1, k + 1)] - w[k]) * f;
  },
};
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
      const o = ctx.createOscillator(), gain = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + len);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(gain).connect(analyser);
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

// Sonic Pi から /kick が届くたびに跳ねる。音からは判定しない
const kick = { age: 9, power: 0, from: 0 };
function hitKick(power) { kick.age = 0; kick.power = power; kick.from = audio.kick; }
function readKick(dt) {
  const ATTACK = 0.03; // 一番大きくなるまでの秒数
  kick.age += dt;
  if (kick.age < ATTACK) { audio.kick = kick.from + (kick.power - kick.from) * kick.age / ATTACK; return; }
  const x = (kick.age - ATTACK) * audio.moon.speed;
  const v = Math.exp(-x * 6) * Math.cos(x * 14);
  audio.kick = kick.power * (v > 0 ? v : v / 0.2844); // 縮みきったところが -1 になるようそろえる
}
// 送られなかった項目や数でない項目は、今の値のまま
const MOON_RANGE = { grow: [1, 2.2], shrink: [0.2, 1], speed: [0.25, 4] };
function setMoon(values) {
  Object.entries(MOON_RANGE).forEach(([key, [lo, hi]], i) => {
    if (Number.isFinite(values[i])) audio.moon[key] = Math.min(hi, Math.max(lo, values[i]));
  });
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

  readKick(dt);

  // 波形が横に暴れないよう、ゼロを上向きに横切る点から描く
  let start = 0;
  for (let i = 1; i < time.length - N; i++) if (time[i - 1] < 0 && time[i] >= 0) { start = i; break; }
  if (frame++ % 3 === 0) waves.unshift(waves.pop());
  for (let i = 0; i < N; i++) waves[0][i] = time[start + i] / audio.peak;
}

// ---- 描画 ----
let current, next, fade = 0, failed = '';

function show(text) { notice.textContent = text; }
function setScene(name) {
  if (!SCENES[name]) {
    show(`映像「${name}」はありません。使える名前: ${Object.keys(SCENES).join(', ')}`);
    setTimeout(() => { if (notice.textContent.startsWith('映像「')) show(''); }, 5000);
    return;
  }
  if (name !== (next ?? current)) next = name;
}

// scenes/*.js を順に読み込む。書き間違いはファイル名つきで知らせる
const errors = [];
addEventListener('error', (e) => {
  const file = (e.filename || '').split('/').pop();
  errors.push(`${file || '映像'}${e.lineno ? ` ${e.lineno}行目` : ''}: ${e.message}`);
  show(errors.join('\n'));
});
function loadScenes(names) {
  return Promise.all(names.map((name) => new Promise((done) => {
    const el = document.createElement('script');
    el.src = `scenes/${encodeURIComponent(name)}.js`;
    el.async = false;
    el.onload = el.onerror = () => {
      if (!SCENES[name] && !errors.some((m) => m.startsWith(`${name}.js`))) {
        errors.push(`${name}.js: 読み込めませんでした。scene('表示名', (c, W, H, t, a) => { ... }) の形で書いてください`);
        show(errors.join('\n'));
      }
      done();
    };
    document.head.append(el);
  })));
}

const t0 = performance.now() / 1000;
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

  const r = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(innerWidth * r), h = Math.round(innerHeight * r);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  g.save();
  try {
    SCENES[current].draw(g, w, h, now / 1000 - t0 + 3, audio);
    if (failed === current) { failed = ''; show(''); }
  } catch (e) {
    g.restore(); g.save();
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    if (failed !== current) { failed = current; show(`${current}.js: ${e.message}`); }
  }
  g.restore();
  if (fade < 1) { g.fillStyle = `rgba(0,0,0,${1 - fade})`; g.fillRect(0, 0, w, h); }
}

bridge.onMessage(async ({ type, value }) => {
  if (type === 'scene') setScene(value);
  if (type === 'kick') hitKick(value);
  if (type === 'moon') setMoon(value);
  if (type === 'notice') show(value);
  if (type === 'init') {
    demo = value.demo;
    await loadScenes(value.scenes);
    next = SCENES.wave ? 'wave' : Object.keys(SCENES)[0];
    requestAnimationFrame(draw);
  }
});
