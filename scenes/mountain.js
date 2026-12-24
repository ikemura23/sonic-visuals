scene('山と星', (c, W, H, t, a) => {
  const s = unit(W, H);
  fill(c, W, H, '#070b1e');
  for (let i = 0; i < 110 * Math.max(1, W / H / 2); i++) {
    const k = (i * 0.56984) % 1, tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
    dot(c, mod(((i * 0.618034) % 1) * W - t * 6 * k * s, W), ((i * 0.754877) % 1) * H * 0.7, (0.6 + k * 1.3 + (a.bass * 0.5 + a.high * tw) * 1.7 * k) * s, k > 0.7 ? '#FAC775' : '#E6F1FB');
  }
  ['#26315f', '#1a2348', '#0f1630'].forEach((col, j) => layer(c, W, H, (x) => {
    const p = x / s + t * (8 + j * 14) + j * 300;
    const n = Math.abs(Math.sin(p * 0.008)) * 0.6 + Math.abs(Math.sin(p * 0.019 + 1)) * 0.28 + Math.abs(Math.sin(p * 0.047 + 2)) * 0.12;
    return H * (0.74 + j * 0.12) - n * (80 - j * 14) * (0.8 + a.bass * 0.35 + a.mid * 0.2) * s;
  }, col));
});
