scene('海の中', (c, W, H, t, a) => {
  const s = unit(W, H);
  ['#0f5f7d', '#0c5070', '#0a4262', '#083553', '#062843'].forEach((col, j) => layer(c, W, H, (x) => (j ? H * j * 0.19 : -9 * s) + 5 * s * Math.sin(x / s * 0.013 + t * 0.4 + j * 2), col));
  c.fillStyle = 'rgba(160,225,235,0.10)'; // 差し込む光
  for (let i = 0; i < 5; i++) {
    const x = W * (0.08 + i * 0.22) + Math.sin(t * 0.3 + i) * 18 * s, w = (12 + a.bass * 26 + i % 2 * 10) * s;
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w * 2.6 - 80 * s, H); c.lineTo(x - w - 80 * s, H); c.fill();
  }
  for (let i = 0; i < 34; i++) { // 魚の群れ
    const g = i % 2, z = 0.6 + hash(i) * 0.7, dir = g ? -1 : 1;
    const x = mod(hash(i + 7) * 190 * s + (g ? W * 0.5 : 0) + dir * t * 24 * s, W + 260 * s) - 40 * s;
    const y = H * (g ? 0.58 : 0.33) + (hash(i + 31) - 0.5) * 80 * s + Math.sin(t * 1.4 + i) * (3 + a.mid * 14) * s, l = 8 * z * s;
    c.fillStyle = g ? '#FAC775' : '#9fd8e0';
    c.beginPath(); c.ellipse(x, y, l, l * 0.42, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(x - dir * l * 0.7, y); c.lineTo(x - dir * l * 1.6, y - l * 0.5); c.lineTo(x - dir * l * 1.6, y + l * 0.5); c.fill();
  }
  ['#0a3a4a', '#06222f'].forEach((col, j) => { // 海草と海底
    const base = (x) => H * (0.88 + j * 0.05) + 7 * s * Math.sin(x / s * 0.014 + j * 3);
    c.strokeStyle = col; c.lineCap = 'round';
    for (let i = 0; i * 26 * s < W + 30 * s; i++) {
      const x = (i + hash(i + j * 40) * 0.8) * 26 * s, h = (30 + hash(i + j * 11) * 70) * s;
      c.lineWidth = (4 + hash(i) * 4) * s; c.beginPath(); c.moveTo(x, base(x) + 6 * s);
      for (let k = 1; k <= 8; k++) c.lineTo(x + Math.sin(t * 1.1 + k * 0.6 + i) * k * (0.9 + a.bass * 2.2) * s, base(x) - h * k / 8);
      c.stroke();
    }
    layer(c, W, H, base, col);
  });
  c.strokeStyle = '#c9f0f2'; c.lineWidth = 1.1 * s; // 泡
  for (let i = 0; i < 26; i++) {
    const p = mod(hash(i) + t * (0.05 + hash(i + 2) * 0.06), 1), r = (1.2 + hash(i + 9) * 3) * (0.7 + a.high * 1.4) * s;
    c.beginPath(); c.arc(hash(i % 6) * W + Math.sin(t * 2 + i) * 7 * s, H * (1 - p), r, 0, TAU); c.stroke();
  }
});
