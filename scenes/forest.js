scene('森', (c, W, H, t, a) => {
  const s = unit(W, H);
  fill(c, W, H, '#0b1d2b'); fill(c, W, H, '#10293a', H * 0.25); fill(c, W, H, '#163748', H * 0.48);
  stars(c, W, H, t, a, 45, 0.4);
  dot(c, W * 0.3, H * 0.27, (38 + a.bass * 12) * s, '#1f4456'); dot(c, W * 0.3, H * 0.27, 28 * s, '#F3E9C8');
  ['#1d4a52', '#173d43', '#102e33', '#0a2024', '#051316'].forEach((col, j) => {
    const gap = (24 + j * 11) * s, off = t * (3 + j * 5) * s + j * 777 * s;
    const ground = (x) => H * (0.64 + j * 0.085) + 9 * s * Math.sin((x + off) / s * 0.009 + j * 2);
    c.fillStyle = col;
    for (let k = Math.floor(off / gap) - 2; k * gap < off + W + gap * 2; k++) { // 針葉樹
      const x = (k + hash(k + j * 31) * 0.7) * gap - off, y = ground(x) + 5 * s;
      const h = (44 + j * 17) * (0.7 + hash(k * 1.7 + j) * 0.6) * (0.95 + a.bass * 0.16) * s, w = h * 0.27;
      const sway = Math.sin(t * 1.2 + k * 0.7) * (1 + a.mid * 6) * s;
      for (let i = 0; i < 4; i++) {
        const b = i * 0.2, g = 1 - i * 0.2;
        c.beginPath(); c.moveTo(x + sway * (b + 0.4), y - h * Math.min(1, b + 0.42)); c.lineTo(x - w * g + sway * b, y - h * (b + 0.06)); c.lineTo(x + w * g + sway * b, y - h * (b + 0.06)); c.fill();
      }
      c.fillRect(x - w * 0.12, y - h * 0.1, w * 0.24, h * 0.12);
    }
    layer(c, W, H, ground, col);
    if (j > 1) for (let i = 0; i < 9; i++) { // ホタル
      const q = i + j * 20, on = Math.max(0, Math.sin(t * (0.8 + hash(q) * 0.7) + q * 2));
      dot(c, mod(hash(q + 3) * W + Math.sin(t * 0.5 + q) * 24 * s - off * 0.3, W), H * (0.55 + hash(q + 8) * 0.38) + Math.cos(t * 0.7 + q) * 9 * s, on * (1.1 + a.high * 2.6) * s, '#F2DE7A');
    }
  });
});
