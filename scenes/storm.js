scene('荒波', (c, W, H, t, a) => {
  const s = unit(W, H) * (W > H ? 1 : 0.62); // 縦長でも波の山が2つ以上見えるようにする
  fill(c, W, H, '#1c2733');
  ['#26343f', '#30414b'].forEach((col, j) => { // 雲
    for (let i = -1; i < 12; i++) dot(c, mod(i * 85 * s + t * (6 + j * 7) * s, W + 170 * s) - 85 * s, (4 + j * -14 + hash(i + j * 20) * 26) * s, (44 + hash(i + 5) * 22) * s, col);
  });
  c.strokeStyle = '#4d6472'; c.lineWidth = s; c.beginPath(); // 雨
  for (let i = 0; i < 40 + a.high * 90; i++) {
    const x = mod(hash(i) * W * 1.2 - t * 90 * s, W * 1.2), y = mod(hash(i + 50) * H + t * (330 + hash(i) * 120) * s, H);
    c.moveTo(x, y); c.lineTo(x - 4 * s, y + 14 * s);
  }
  c.stroke();
  ['#3d6670', '#2f5560', '#234550', '#17343f', '#0c222c'].forEach((col, j) => {
    const h = (20 + j * 8) * (0.55 + a.bass * 0.95) * s, k = 0.017 - j * 0.0018;
    // 山をとがらせた波
    const f = (x) => { const p = x / s * k + t * (0.8 + j * 0.16) + j * 1.9; return H * (0.52 + j * 0.115) - h * (1.5 * (1 - Math.abs(Math.sin(p))) ** 1.4 + 0.25 * Math.sin(p * 2.7 + t)); };
    layer(c, W, H, f, col, '#cfe3e4', (1.2 + j * 0.35) * s);
    for (let n = Math.floor((t * (0.8 + j * 0.16) + j * 1.9) / Math.PI); ; n++) { // 波しぶき
      const x = (n * Math.PI - t * (0.8 + j * 0.16) - j * 1.9) / k * s;
      if (x > W + 40 * s) break;
      for (let i = 0; i < 7; i++) dot(c, x + (hash(i + n) - 0.3) * 34 * s, f(x) - hash(i * 7 + n) * (3 + a.bass * 26) * s, (0.8 + hash(i + 3) * 1.7) * s, '#e8f3f2');
    }
  });
});
