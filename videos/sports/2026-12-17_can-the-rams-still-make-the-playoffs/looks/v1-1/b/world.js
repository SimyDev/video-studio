/* The bighorn plate. An engraved natural-history plate of a ram's horn, lying on a walnut desk under a lamp from the upper left.
   The horn has 100 growth rings, spaced so that each holds the same amount of horn, and the rings at its tip are gilded: as many
   as the playoff odds. Ink lines on cream paper, shaded the way an engraver shades: thick lines where the light does not reach.
   Room for the camera: in along the horn to the gold, across the plate, out to the desk and the brass dividers. */
const W = 1080, H = 1920, TURN = -1.1 * Math.PI / 180;
const PAPER = [70, 96, 1010, 1650];                                    // left, top, right, bottom of the sheet, before it is turned
const HC = [520, 890], R0 = 322, B = .17, TH = 5.05, A0 = -2.55, W0 = 196, N = 900, RINGS = 100;
const INK = '#2a1e14', L = (() => { const v = [-.55, -.7, .6], m = Math.hypot(...v); return v.map((x) => x / m); })();

/* The horn: a log spiral from its base (u = 0) to its tip (u = 1), and how wide it is there. */
const spine = (u) => { const th = u * TH, r = R0 * Math.exp(-B * th), a = A0 + th; return [HC[0] + Math.cos(a) * r, HC[1] + Math.sin(a) * r]; };
const wide = (u) => 12 + (W0 - 12) * Math.pow(1 - u, .9);
function horn() {
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = spine(u), q = spine(Math.min(1, u + 1e-3)), o = spine(Math.max(0, u - 1e-3)); let tx = q[0] - o[0], ty = q[1] - o[1]; const m = Math.hypot(tx, ty); tx /= m; ty /= m;
    let nx = -ty, ny = tx; if (nx * (p[0] - HC[0]) + ny * (p[1] - HC[1]) < 0) { nx = -nx; ny = -ny; }
    pts.push({ u, x: p[0], y: p[1], tx, ty, nx, ny, w: wide(u) });
  }
  let area = 0; pts.forEach((p, i) => { if (i) area += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) * (p.w + pts[i - 1].w) / 2; p.area = area; });
  pts.forEach((p) => { p.area /= area; });
  return pts;
}
const at = (pts, a) => pts.find((p) => p.area >= a) ?? pts[pts.length - 1];        // where a share of the horn has been passed
const edge = (p, v) => [p.x + p.nx * p.w / 2 * v, p.y + p.ny * p.w / 2 * v];
function outline(pts, from = 0, to = 1) {
  const part = pts.filter((p) => p.area >= from - 1e-9 && p.area <= to + 1e-9), g = new Path2D();
  part.forEach((p, i) => (i ? g.lineTo(...edge(p, 1)) : g.moveTo(...edge(p, 1))));
  const end = part[part.length - 1]; if (to >= 1) g.arc(end.x, end.y, end.w / 2, Math.atan2(end.ny, end.nx), Math.atan2(end.ny, end.nx) + Math.PI);
  for (let i = part.length - 1; i >= 0; i--) g.lineTo(...edge(part[i], -1)); g.closePath(); return g;
}
/* How much lamp falls on the horn at offset v across it (-1 inner edge, 1 outer edge): it is round, like a tube. */
const lit = (p, v) => { const z = Math.sqrt(Math.max(0, 1 - v * v)); return Math.max(0, p.nx * v * L[0] + p.ny * v * L[1] + z * L[2]); };

function plate(k, odds) {
  const pts = horn(), gold = 1 - odds.value / 100;
  const paper = k.canvas(W, H, (g) => {
    const [x0, y0, x1, y1] = PAPER, r = k.rng(3);
    g.fillStyle = k.ramp(g, x0, y0, x1, y1, [[0, '#f6ecd4'], [.6, '#efe2c4'], [1, '#e4d2ae']]); g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let i = 0; i < 26; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), s = 3 + r() * 14; g.save(); g.filter = `blur(${s * .6}px)`; g.fillStyle = k.alpha('#b98a52', .12 + r() * .12); g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.restore(); }   // foxing
    g.save(); g.filter = 'blur(26px)'; g.strokeStyle = k.alpha('#a07040', .28); g.lineWidth = 50; g.strokeRect(x0, y0, x1 - x0, y1 - y0); g.restore();   // the edges have aged
    g.strokeStyle = INK; g.lineWidth = 3.2; g.strokeRect(x0 + 34, y0 + 34, x1 - x0 - 68, y1 - y0 - 68); g.lineWidth = 1.2; g.strokeRect(x0 + 46, y0 + 46, x1 - x0 - 92, y1 - y0 - 92);
    for (const [cx, cy] of [[x0 + 40, y0 + 40], [x1 - 40, y0 + 40], [x0 + 40, y1 - 40], [x1 - 40, y1 - 40]]) { g.fillStyle = '#f3e8ce'; g.fillRect(cx - 14, cy - 14, 28, 28); g.save(); g.translate(cx, cy); g.rotate(Math.PI / 4); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(-8, -8, 16, 16); g.fillStyle = INK; g.fillRect(-3, -3, 6, 6); g.restore(); }
    // under the title: a rule with a diamond
    g.fillStyle = INK; g.fillRect(250, 368, 210, 2); g.fillRect(620, 368, 210, 2); g.save(); g.translate(540, 369); g.rotate(Math.PI / 4); g.fillRect(-7, -7, 14, 14); g.restore();
  }, 1);

  const art = k.canvas(W, H, (g) => {
    // the shadow it would have if it lay on the page: none, it is printed. But the plate printer tinted it lightly
    const body = outline(pts);
    g.fillStyle = '#eadbb8'; g.fill(body);
    g.save(); g.clip(outline(pts, gold, 1));
    g.fillStyle = k.ramp(g, 300, 600, 700, 1050, [[0, '#f8df8a'], [.45, '#d9a540'], [.7, '#b07a22'], [1, '#e8c060']]); g.fillRect(0, 0, W, H); g.restore();
    // hatching along the horn, thick where it turns from the lamp
    g.lineCap = 'round';
    for (let k2 = 0; k2 < 30; k2++) {
      const v = -.96 + 1.92 * k2 / 29;
      for (let i = 1; i <= N; i++) {
        const a = pts[i - 1], b = pts[i], d = 1 - lit(b, v), onGold = b.area > gold; if (d < .18) continue;
        g.strokeStyle = onGold ? '#6a4410' : INK; g.globalAlpha = onGold ? .75 : .9;
        g.lineWidth = Math.min(b.w / 30, 3.2) * Math.pow(d, 1.6) * 1.6; g.beginPath(); g.moveTo(...edge(a, v)); g.lineTo(...edge(b, v)); g.stroke();
      }
    }
    g.globalAlpha = 1;
    // cross-hatching in the deepest shade, across the horn
    for (let i = 0; i < N; i += 3) { const p = pts[i]; for (let v = .25; v < .98; v += .05) { const d = 1 - lit(p, v); if (d < .62) continue; g.strokeStyle = p.area > gold ? '#6a4410' : INK; g.lineWidth = .7 * (d - .55) * 3; const [x, y] = edge(p, v); g.beginPath(); g.moveTo(x - p.tx * 2, y - p.ty * 2); g.lineTo(x + p.tx * 2 + p.nx * 4, y + p.ty * 2 + p.ny * 4); g.stroke(); } }
    // the growth rings: a ridge, and its shadow toward the base
    const jr = k.rng(17);
    for (let n = 1; n < RINGS; n++) {
      const p = at(pts, (n + (jr() - .5) * .5) / RINGS), [ox, oy] = edge(p, 1), [ix, iy] = edge(p, -1), bulge = p.w * (.1 + jr() * .1), onGold = n / RINGS > gold;
      const gap = 1 / RINGS / Math.max(1e-6, (at(pts, Math.min(1, n / RINGS + .005)).area - p.area) / Math.max(1, Math.hypot(at(pts, Math.min(1, n / RINGS + .005)).x - p.x, at(pts, Math.min(1, n / RINGS + .005)).y - p.y)));   // how far apart the rings are here
      g.strokeStyle = onGold ? '#5a3608' : INK; const base = Math.min(.9 + 1.6 * p.w / W0, gap * .3) * (n % 5 ? 1 : 1.6);
      for (let j = 0; j < 16; j++) {                                   // the engraver's line swells where the lamp does not reach
        const v0 = 1 - j / 8, v1 = 1 - (j + 1) / 8, b0 = bulge * Math.sqrt(1 - v0 * v0), b1 = bulge * Math.sqrt(1 - v1 * v1), [ax, ay] = edge(p, v0), [bx, by] = edge(p, v1);
        g.lineWidth = base * (.25 + 1.5 * Math.pow(1 - lit(p, (v0 + v1) / 2), 1.3)); g.beginPath(); g.moveTo(ax + p.tx * b0, ay + p.ty * b0); g.lineTo(bx + p.tx * b1, by + p.ty * b1); g.stroke();
      }
      g.strokeStyle = onGold ? k.alpha('#fff3c0', .9) : k.alpha('#fff8e8', .8); g.lineWidth = .8 + p.w / W0;
      g.beginPath(); g.moveTo(ox + p.tx * 2.4, oy + p.ty * 2.4); g.quadraticCurveTo(p.x + p.tx * (bulge + 2.4), p.y + p.ty * (bulge + 2.4), ix + p.tx * 2.4, iy + p.ty * 2.4); g.stroke();
    }
    // its outline, heavier on the shaded side
    g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(body);
    g.lineWidth = 4.5; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...edge(p, -1)) : g.moveTo(...edge(p, -1)))); g.stroke();
    // the cut end at the base, where it was taken from the skull: bone, ringed
    const b = pts[0], ang = Math.atan2(b.ny, b.nx);
    g.save(); g.translate(b.x, b.y); g.rotate(ang);
    g.fillStyle = '#e8d7b2'; g.beginPath(); g.ellipse(0, 0, b.w / 2, 30, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke();
    for (let i = 1; i < 6; i++) { g.lineWidth = .9; g.beginPath(); g.ellipse(-4 * i, 1, b.w / 2 * (1 - i * .15), 30 * (1 - i * .15), 0, 0, 7); g.stroke(); }
    g.fillStyle = k.alpha(INK, .85); g.beginPath(); g.ellipse(-20, 2, b.w / 2 * .28, 30 * .28, 0, 0, 7); g.fill();
    g.restore();
  }, 2);
  const tip = at(pts, gold + (1 - gold) * .45);
  return { paper, art, pts, gold, tip };
}

/* Brass dividers lying across the corner of the plate, near and out of focus a little. */
function dividers(k) {
  return k.canvas(520, 760, (g) => {
    g.translate(380, 60);
    const leg = (ang) => { g.save(); g.rotate(ang); const p = new Path2D(); p.moveTo(-13, 30); p.lineTo(13, 30); p.lineTo(3, 640); p.lineTo(0, 668); p.lineTo(-3, 640); p.closePath();
      g.save(); g.filter = 'blur(9px)'; g.translate(16, 20); g.fillStyle = 'rgba(30,14,4,.5)'; g.fill(p); g.restore();
      g.fillStyle = k.ramp(g, -13, 0, 13, 0, [[0, '#fff0b8'], [.3, '#d8a848'], [.75, '#8a5a18'], [1, '#4a2e08']]); g.fill(p);
      g.fillStyle = '#c8ccd0'; g.beginPath(); g.moveTo(-4, 560); g.lineTo(4, 560); g.lineTo(0, 668); g.closePath(); g.fill(); g.restore(); };
    leg(.20); leg(.52);
    g.save(); g.filter = 'blur(8px)'; g.fillStyle = 'rgba(30,14,4,.5)'; g.beginPath(); g.arc(16, 22, 40, 0, 7); g.fill(); g.restore();
    g.fillStyle = k.ball(g, 0, 0, 38, [[0, '#fff4c8'], [.4, '#d8a848'], [1, '#5a3a0a']]); g.beginPath(); g.arc(0, 0, 38, 0, 7); g.fill();
    g.fillStyle = '#5a3a0a'; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill();
  }, 2);
}

export function setup(k) {
  const odds = k.stat('rams_playoff_odds');
  return { odds, ...plate(k, odds), dividers: dividers(k) };
}

const DESK = `
vec3 wood(vec2 p){ float g=fb(vec2(p.x*.0035,p.y*.0007))*7.+p.x*.006; float r=fract(g); vec3 c=mix(vec3(.15,.08,.04),vec3(.30,.17,.08),smoothstep(0.,.55,r)*smoothstep(1.,.55,r)); return c*(.82+.36*n(vec2(p.x*.25,p.y*.012))); }
vec4 pixel(vec2 p){
  vec3 c=wood(p); c=over(c,at(shade,p)); c=over(c,at(sheet,p));
  vec4 g=at(gilt,p); float band=smoothstep(.0,.08,.08-abs(fract((p.x*.7+p.y*.7)*.0016-t*.18)-.5)*.16);    /* the lamp sliding over the gold leaf */
  c+=g.a*vec3(1.,.85,.5)*(.10+.55*band*(.6+.4*n(p*.08)));
  c=over(c,at(type,p)); c=over(c,at(near,p));
  float lamp=exp(-length(p-vec2(-80.,-60.))/1700.); c*=.42+.95*lamp; c+=vec3(1.,.8,.55)*.05*lamp;
  return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { odds } = s, shade = k.layer('shade'), sheet = k.layer('sheet'), gilt = k.layer('gilt'), type = k.layer('type'), near = k.layer('near');
  const [x0, y0, x1, y1] = PAPER, drift = 3 * Math.sin(t * .35);
  const place = (g) => { g.translate(540, 900 + drift); g.rotate(TURN); g.translate(-540, -900); };
  shade.save(); shade.filter = k.blur(22); place(shade); shade.fillStyle = 'rgba(10,4,0,.7)'; shade.fillRect(x0 + 18, y0 + 26, x1 - x0, y1 - y0); shade.restore();
  sheet.save(); place(sheet); sheet.drawImage(s.paper, 0, 0, W, H); sheet.drawImage(s.art, 0, 0, W, H); sheet.restore();
  gilt.save(); place(gilt); gilt.clip(outline(s.pts, s.gold, 1)); gilt.fillStyle = '#ffffff'; gilt.fillRect(0, 0, W, H); gilt.restore();

  type.save(); place(type);
  k.text(type, 'RAMS', 540, 340, { font: 'title', size: 150, align: 'center', color: INK, track: .16 });
  k.text(type, 'Still a playoff shot?', 540, 440, { font: 'label', size: 54, align: 'center', color: '#5a3a20' });
  const tip = s.tip, q = k.out(t, .4, 1);                                      // a leader line, as on a specimen plate, from the gold to the figure
  type.strokeStyle = INK; type.lineWidth = 1.6; type.beginPath(); type.moveTo(tip.x, tip.y); type.lineTo(k.mix(tip.x, 400, q), k.mix(tip.y, 1140, q)); type.stroke();
  type.fillStyle = INK; type.beginPath(); type.arc(tip.x, tip.y, 5, 0, 7); type.fill();
  k.text(type, k.say('{}%', odds), 345, 1312, { font: 'number', size: 230, align: 'center', color: '#7a2e1e', fit: 420 });
  k.text(type, 'chance to make the playoffs', 345, 1368, { font: 'label', size: 40, align: 'center', color: INK, fit: 440 });
  k.text(type, 'Ovis canadensis', 790, 1368, { font: 'label', size: 32, align: 'center', color: '#6a4a2a' });
  type.restore();
  near.drawImage(s.dividers, 640 + 4 * Math.sin(t * .3), 1290, s.dividers.w, s.dividers.h);

  const view = k.pass(DESK, { shade, sheet, gilt, type, near }, { to: 'scene' });
  k.finish([view], { print: .3, paper: .6, grain: .03, vignette: .35, glow: .15, from: .85 });
}
