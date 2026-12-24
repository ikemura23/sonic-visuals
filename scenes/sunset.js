scene('夕日の海', (c, W, H, t, a) => {
  const s = unit(W, H);
  fill(c, W, H, '#26215C'); fill(c, W, H, '#3C3489', H * 0.24); fill(c, W, H, '#993556', H * 0.36);
  dot(c, W / 2, H * 0.42, (42 + a.bass * 12) * s, '#FAC775');
  ['#185FA5', '#14528f', '#0C447C', '#083761', '#042C53', '#021c36'].forEach((col, j) => {
    const h = (4 + j * 3.2) * (0.6 + a.bass * 1.1 + a.mid * 0.3) * s;
    layer(c, W, H, (x) => H * (0.46 + j * 0.09) + h * (Math.sin(x / s * (0.024 - j * 0.0025) + t * (0.8 + j * 0.18) + j * 2) + 0.5 * Math.sin(x / s * 0.041 - t * 1.1 + j)), col, '#85B7EB', 0.8 * s);
  });
});
