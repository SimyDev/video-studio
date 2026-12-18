/* B · Neon: the sign over the door of a sports bar, on brick, at night. */
const ORANGE = '#ff7a35', BLUE = '#4a9bff', WHITE = '#fff4e6';
export async function setup(k) {
  const wall = k.canvas(1080, 1920, (g) => {
    const r = k.rng(9); g.fillStyle = '#120c0c'; g.fillRect(0, 0, 1080, 1920);
    for (let row = 0, y = 0; y < 1920; row++, y += 64) for (let x = (row % 2) * -70; x < 1080; x += 140) {
      const v = r(); g.fillStyle = `rgb(${52 + v * 30 | 0},${26 + v * 14 | 0},${24 + v * 10 | 0})`; g.fillRect(x + 4, y + 4, 132, 56);
    }
    k.stipple(g, k.rng(2), 260000, (x, y) => [.5, r() < .5 ? '#000000' : '#8a5a48', .3]);
  });
  return { wall };
}
const glowText = (k, g, words, x, y, o, color, core) => {
  for (const [b, a] of [[38, .45], [14, .6]]) { g.filter = k.blur(b); k.text(g, words, x, y, { ...o, color, opacity: a }); }
  g.filter = 'none'; k.text(g, words, x, y, { ...o, color: core, edge: color, edgeWidth: 4 });
};
export function draw(k, t, s) {
  const back = k.layer('back'); back.drawImage(s.wall, 0, 0, 1080, 1920);
  back.globalCompositeOperation = 'screen';
  for (const [x, y, r, c] of [[540, 820, 560, '#ff6a2a'], [540, 1110, 560, '#2b6cff']]) { back.fillStyle = k.ball(back, x, y, r, [[0, k.alpha(c, .34)], [1, k.alpha(c, 0)]], x, y); back.fillRect(0, 0, 1080, 1920); }
  back.globalCompositeOperation = 'source-over';
  const neon = k.layer('neon');
  const frame = (blur, w, c, a) => { neon.filter = blur ? k.blur(blur) : 'none'; neon.globalAlpha = a; neon.strokeStyle = c; neon.lineWidth = w; neon.beginPath(); neon.roundRect(90, 560, 900, 800, 60); neon.stroke(); neon.beginPath(); neon.roundRect(116, 586, 848, 748, 40); neon.stroke(); neon.globalAlpha = 1; };
  frame(22, 14, ORANGE, .8); frame(0, 7, '#ffd2b0', 1);
  neon.filter = 'none'; neon.fillStyle = '#2a2a2a'; for (const [x, y] of [[90, 760], [990, 760], [90, 1160], [990, 1160]]) { neon.fillRect(x - 10, y - 16, 20, 32); }
  glowText(k, neon, 'FIRST', 540, 880, { font: 'monoton', size: k.fill('FIRST', 700, 'monoton'), align: 'center' }, ORANGE, '#ffe3cc');
  glowText(k, neon, 'STRING', 540, 1110, { font: 'monoton', size: k.fill('STRING', 780, 'monoton'), align: 'center' }, BLUE, '#d9ebff');
  glowText(k, neon, 'SPORTS', 540, 1262, { font: 'bungee', size: 78, align: 'center', track: .35 }, '#ff9a5c', '#ffe9d8');
  k.finish(['back', 'neon'], { glow: .55, from: .55, grain: .035, vignette: .4, print: .1 });
}
