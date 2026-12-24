scene('波打ち際', (c, W, H, t, a) => {
  const s = unit(W, H);
  fill(c, W, H, '#6e5560');
  for (let i = 0; i < 90; i++) dot(c, hash(i) * W, H * (0.5 + hash(i + 60) * 0.5), (0.6 + hash(i + 4)) * s, i % 3 ? '#836873' : '#5b4550');
  // 真上から見た波。奥（上）の海が手前の砂浜へ寄せる
  const edge = (j) => (x) => H * (0.74 - j * 0.135) + Math.sin(t * 0.7 - j * 0.75) * (15 - j * 1.6) * s + a.bass * (24 - j * 3) * s
    + 9 * s * Math.sin(x / s * 0.013 + j * 1.8 + t * 0.12) + 5 * s * Math.sin(x / s * 0.031 - j + t * 0.2);
  const above = (f, col) => { c.save(); c.translate(0, H); c.scale(1, -1); layer(c, W, H, (x) => H - f(x), col); c.restore(); };
  above((x) => edge(0)(x) + 13 * s, '#594450'); // ぬれた砂
  ['#3f8d98', '#2b7488', '#1d5c77', '#134663', '#0b3150'].forEach((col, j) => {
    const f = edge(j);
    above((x) => f(x) + (3.5 + a.mid * 5 - j * 0.4) * s, '#dcefeb');
    above(f, col);
    for (let i = 0; i < 34; i++) { // 泡
      const x = hash(i + j * 50) * W;
      dot(c, x, f(x) - hash(i + 8) * (9 + a.high * 20) * s, (0.7 + hash(i + 1) * 1.5) * s, '#dcefeb');
    }
  });
});
