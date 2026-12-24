// ===== 映像の共通部品（visual-samples.html と同じもの） =====
// 各映像は scenes/名前.js で scene('表示名', (c, W, H, t, a) => { ... }) と書く。
//   c: Canvas 2D / W,H: 画面サイズ / t: 経過秒 / a: { bass, mid, high } 各0〜1、kick（/kick の合図。-1〜1）、moon（/moon の設定）、wave(u, row)
// 画風: 単色の面を重ねる。グラデーション、ぼかし、発光は使わない。
//
// 縦長（9:16）で、大事な絵が左右にはみ出さないようにするには:
//   - 大きさは必ず s = unit(W, H) の倍数で決める（H / 340 を直接使わない）。
//     9:16 では s = W / 210 になるので、画面の幅はちょうど 210 * s
//   - 横の位置は W の割合（W * 0.5 など）で決め、大事な絵は中央から左右 ±95 * s 以内に置く
//   - 横に流れるものは mod(x, W) で回すか、W を超えたら描かない
const TAU = Math.PI * 2;
// 大きさの基準。縦長でも横長でも、絵が小さすぎたりはみ出したりしないようにする
const unit = (W, H) => Math.min(H / 340, W / 210);
const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const mod = (x, m) => ((x % m) + m) % m;
const fill = (c, W, H, color, y = 0) => { c.fillStyle = color; c.fillRect(0, y, W, H - y); };
const dot = (c, x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, Math.max(r, 0), 0, TAU); c.fill(); };
// 線 f(x) より下を塗る。line があれば縁取りする
function layer(c, W, H, f, color, line, width = 1) {
  const step = Math.max(2, W / 320);
  c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x <= W + step; x += step) c.lineTo(x, f(x));
  c.lineTo(W, H); c.closePath(); c.fillStyle = color; c.fill();
  if (!line) return;
  c.beginPath();
  for (let x = 0; x <= W + step; x += step) c.lineTo(x, f(x));
  c.strokeStyle = line; c.lineWidth = width; c.stroke();
}
function stars(c, W, H, t, a, n, bottom) {
  const s = unit(W, H);
  for (let i = 0; i < n; i++) {
    const k = hash(i + 0.5), tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 2.4);
    dot(c, mod(hash(i) * W - t * 3 * k * s, W), hash(i + 99) * H * bottom, (0.5 + k * 1.1 + a.high * tw * 1.6 * k) * s, k > 0.72 ? '#FAC775' : '#E6F1FB');
  }
}

// 映像の登録。名前はファイル名（scenes/sunset.js なら sunset）
const SCENES = {};
function scene(label, draw) {
  const name = decodeURIComponent(document.currentScript.src.split('/').pop().replace(/\.js$/, ''));
  SCENES[name] = { label, draw };
}
