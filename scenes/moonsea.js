scene('月夜の海', (c, W, H, t, a) => {
  const s = unit(W, H), mx = W * (W > H ? 0.68 : 0.5), hy = H * 0.52;
  fill(c, W, H, '#080d26'); fill(c, W, H, '#101a40', H * 0.26); fill(c, W, H, '#1b2a5a', H * 0.42);
  // 星。位置と流れは stars() と同じで、中音か高音に合わせて大きく光る
  for (let i = 0; i < 70; i++) {
    const k = hash(i + 0.5), tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 2.4), v = i % 2 ? a.high : a.mid;
    dot(c, mod(hash(i) * W - t * 3 * k * s, W), hash(i + 99) * H * 0.48, (0.5 + k * 1.1 + v * (0.4 + 0.6 * tw) * 4 * k) * s, k > 0.72 ? '#FAC775' : '#E6F1FB');
  }
  // 月。/kick の合図のたびに膨らみ、縮んでから元に戻る。大きさは /moon で変わる
  const z = 1 + a.kick * (a.kick > 0 ? a.moon.grow - 1 : 1 - a.moon.shrink);
  dot(c, mx, H * 0.24, 40 * z * s, '#2b3b70');
  dot(c, mx, H * 0.24, 30 * z * s, '#F3E9C8');
  ['#12315c', '#0f2a50', '#0c2344', '#091b37', '#06142a'].forEach((col, j) => {
    const h = (2.5 + j * 2.6) * (0.6 + a.bass * 1.2) * s;
    const f = (x) => hy + j * j * 5.2 * s + j * 11 * s + h * (Math.sin(x / s * (0.03 - j * 0.004) - t * (0.6 + j * 0.15) + j * 1.7) + 0.4 * Math.sin(x / s * 0.05 + t + j));
    layer(c, W, H, f, col, '#3f629c', 0.8 * s);
    // 月明かりの道。高音で伸び、中音で左右に広がり、低音で太くなる
    c.lineCap = 'round'; c.strokeStyle = '#F3E9C8'; c.lineWidth = (1.4 + j * 0.5) * (1 + a.bass * 0.5) * s;
    for (let i = 0; i < 4 + j; i++) {
      const w = (5 + hash(i + j * 9) * (12 + j * 9)) * (0.5 + a.high * 1.9) * (0.6 + 0.4 * Math.sin(t * 2 + i * 2 + j)) * s;
      const x = mx + (hash(i * 3 + j) - 0.5) * (30 + j * 26) * (1 + a.mid * 0.35) * s, y = f(x) + (5 + hash(i + j * 5) * (8 + j * 6)) * s;
      c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.stroke();
    }
  });
});
