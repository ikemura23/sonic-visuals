// 波形: いま鳴っている音の形（いちばん明るい線）と、その残像
scene('波形', (c, W, H, t, a) => {
  const s = unit(W, H), L = 0.75 + (a.bass + a.mid) * 0.3;
  fill(c, W, H, '#04141c');
  ['#085041', '#0F6E56', '#1D9E75', '#5DCAA5', '#E1F5EE'].forEach((col, j) => {
    const row = 4 - j; // 0 が最新
    c.strokeStyle = col; c.lineWidth = (j === 4 ? 2.5 : 1.5) * s; c.beginPath();
    for (let x = 0; x <= W; x += 3) {
      const u = x / W;
      const v = a.wave(0.25 + u * 0.5, row) * L * 90 + 4 * Math.sin(u * 14 + t * 3 + j * 0.5); // 無音でも少しゆれる
      c.lineTo(x, H / 2 + Math.sin(u * Math.PI) * v * s);
    }
    c.stroke();
  });
});
