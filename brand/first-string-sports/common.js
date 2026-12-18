/* Shared by the logo worlds: words on a circle, stars, and a felt or chalk texture for a layer. */
/** Letters around a circle. mid is the angle of the middle (-PI/2 is the top). Top reads clockwise, bottom: true reads along the bottom. */
export function arc(k, g, words, cx, cy, r, mid, { gap = 0, bottom = false, ...o } = {}) {
  const chars = [...words], ws = chars.map((c) => k.measure(c, { font: o.font, size: o.size }).width + gap * o.size);
  const total = ws.reduce((a, b) => a + b, 0), dir = bottom ? -1 : 1; let a = mid - dir * total / 2 / r;
  chars.forEach((c, i) => {
    const m = a + dir * ws[i] / 2 / r;
    k.text(g, c, cx + r * Math.cos(m), cy + r * Math.sin(m), { ...o, align: 'center', turn: (m * 180 / Math.PI) + (bottom ? -90 : 90) });
    a += dir * ws[i] / r;
  });
}
export function star(g, x, y, R, r = R * .45, n = 5, turn = -Math.PI / 2) {
  g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = turn + i * Math.PI / n, d = i % 2 ? r : R; g.lineTo(x + d * Math.cos(q), y + d * Math.sin(q)); } g.closePath();
}
/** Words with outlines stacked under them, widest first: rings = [[colour, width], …]. */
export function rings(k, g, words, x, y, o, list) {
  for (const [c, w] of list) k.text(g, words, x, y, { ...o, color: c, edge: c, edgeWidth: w });
  k.text(g, words, x, y, o);
}
