scene('惑星', (c, W, H, t, a) => {
  const s = unit(W, H), x = W * 0.5, y = H * 0.5, R = Math.min(78 * s, W * 0.215) * (1 + a.bass * 0.1), tilt = -0.36;
  fill(c, W, H, '#090a1f');
  layer(c, W, H, (u) => H * 0.62 + 50 * s * Math.sin(u / s * 0.006 + 1 + t * 0.03), '#0e1030');
  stars(c, W, H, t, a, 130, 1);
  dot(c, W * 0.15, H * 0.24, 25 * s, '#2f7f86'); // 遠くの惑星
  c.save(); c.beginPath(); c.arc(W * 0.15, H * 0.24, 25 * s, 0, TAU); c.clip(); dot(c, W * 0.15 + 13 * s, H * 0.24 + 9 * s, 27 * s, '#1f5a69'); c.restore();
  dot(c, W * 0.29, H * 0.8, 10 * s, '#D4537E');
  const ring = (from) => [[1.45, '#8a7fd0', 7], [1.66, '#c9b8e8', 9], [1.88, '#6a5fb4', 5], [2.04, '#FAC775', 1.6]].forEach(([k, col, w], i) => {
    c.strokeStyle = col; c.lineWidth = w * (0.8 + a.mid * 0.7) * s; c.lineCap = 'butt';
    c.beginPath(); c.ellipse(x, y, R * (k + a.bass * 0.05 * i), R * (k + a.bass * 0.05 * i) * 0.27, tilt, from, from + Math.PI); c.stroke();
  });
  const m = t * 0.45, mx = x + Math.cos(m) * R * 2.5 * Math.cos(tilt) - Math.sin(m) * R * 0.75 * Math.sin(tilt), my = y + Math.cos(m) * R * 2.5 * Math.sin(tilt) + Math.sin(m) * R * 0.75 * Math.cos(tilt);
  const moon = () => dot(c, mx, my, 9 * s, '#E6F1FB');
  if (Math.sin(m) < 0) moon();
  ring(Math.PI);
  dot(c, x, y, R, '#D9825B');
  c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip(); c.translate(x, y); c.rotate(tilt);
  [['#E8A56F', -0.72, 0.2], ['#B95F4C', -0.36, 0.17], ['#F0BE84', -0.06, 0.2], ['#C76E52', 0.26, 0.15], ['#A24E48', 0.55, 0.3]].forEach(([col, v, h], i) => {
    c.fillStyle = col; c.beginPath();
    const e = (u, o) => R * (v + o + 0.025 * (1 + a.mid * 1.5) * Math.sin(u * 7 + t * (0.6 + i * 0.15) + i * 2));
    for (let u = -1.1; u <= 1.1; u += 0.04) c.lineTo(u * R, e(u, 0));
    for (let u = 1.1; u >= -1.1; u -= 0.04) c.lineTo(u * R, e(u + 0.5, h));
    c.fill();
  });
  c.rotate(-tilt); c.fillStyle = 'rgba(20,10,40,0.42)'; // 影
  c.beginPath(); c.arc(0, 0, R * 1.02, 0, TAU); c.arc(-R * 0.36, -R * 0.26, R * 1.06, 0, TAU, true); c.fill('evenodd');
  c.restore();
  ring(0);
  if (Math.sin(m) >= 0) moon();
});
