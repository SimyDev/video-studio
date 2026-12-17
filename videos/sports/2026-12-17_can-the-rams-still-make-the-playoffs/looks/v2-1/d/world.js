/* House of cards. Whose house? A teak table in an LA living room, seen from a chair, with the afternoon sun coming low from the left
   through the blinds. There was a house of a hundred cards on it, eight storeys high. It came down: only as many cards as the
   playoff odds still stand, the ground floor, and all the others lie flat around it, where they fell. A legal pad has the notes.
   The table is a real plane in centimetres seen by one camera, so the camera can lean in to the cards, slide along the table, or
   look straight down. */
const W = 1080, H = 1920, ALL = 100, CW = 6.3, CH = 8.8, LEAN = 18 * Math.PI / 180;
const CAM = { y: 26, z: -58, p: 21 * Math.PI / 180, f: 1450, cx: 540, cy: 840 };
const SUN = [.82, -.42, .38];                      // the direction the light travels: from the left, a little from in front, and low
function P([X, Y, Z]) { const y = Y - CAM.y, z = Z - CAM.z, s = Math.sin(CAM.p), c = Math.cos(CAM.p), d = -y * s + z * c, u = y * c + z * s; return [CAM.cx + CAM.f * X / d, CAM.cy - CAM.f * u / d, d]; }
const ground = ([X, Y, Z]) => [X - SUN[0] * Y / SUN[1], 0, Z - SUN[2] * Y / SUN[1]];     // where a point's shadow falls on the table

/* The back of a card: a white border, royal blue, and a fine gold lattice. */
function back(k) {
  return k.canvas(126, 176, (g, w, h) => {
    g.fillStyle = '#fbf8f0'; g.beginPath(); g.roundRect(0, 0, w, h, 8); g.fill();
    g.fillStyle = '#0a3aa8'; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 4); g.fill();
    g.save(); g.beginPath(); g.rect(11, 11, w - 22, h - 22); g.clip(); g.strokeStyle = 'rgba(255,190,50,.75)'; g.lineWidth = 1.3;
    for (let i = -h; i < w + h; i += 12) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); }
    g.restore(); g.strokeStyle = '#ffc23a'; g.lineWidth = 2; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#0a3aa8'; g.beginPath(); g.ellipse(w / 2, h / 2, 26, 36, 0, 0, 7); g.fill(); g.strokeStyle = '#ffc23a'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = '#ffc23a'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? 7 : 17; g.lineTo(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr * 1.3); } g.fill();
  }, 2);
}

/* The cards: what still stands (A-frames with flat cards on top), and the ones that fell, flat on the table. Each is four corners. */
function cards(k, odds) {
  const r = k.rng(23), stand = Math.round(odds.value * ALL / 100), out = [], f = Math.max(1, Math.floor((stand + 1) / 3)), flats = Math.min(f - 1, stand - 2 * f), bx = CH * Math.sin(LEAN), top = CH * Math.cos(LEAN), gap = 2 * bx + .7;
  const x0 = -(f - 1) * gap / 2, Z0 = 2;
  for (let i = 0; i < f && out.length < stand; i++) {
    const X = x0 + i * gap;
    for (const side of [-1, 1]) out.push({ up: true, side, q: [[X + side * bx, 0, Z0 - CW / 2], [X + side * bx, 0, Z0 + CW / 2], [X, top, Z0 + CW / 2], [X, top, Z0 - CW / 2]] });
  }
  for (let i = 0; i < flats; i++) { const X = x0 + (i + .5) * gap, y = top + .06; out.push({ up: true, flat: true, q: [[X - CH / 2, y, Z0 - CW / 2], [X + CH / 2, y, Z0 - CW / 2], [X + CH / 2, y, Z0 + CW / 2], [X - CH / 2, y, Z0 + CW / 2]] }); }
  while (out.length < stand) { const X = x0 + f * gap - bx * .3; out.push({ up: true, side: -1, q: [[X + bx, 0, Z0 - CW / 2], [X + bx, 0, Z0 + CW / 2], [X - bx * .2, top * .98, Z0 + CW / 2], [X - bx * .2, top * .98, Z0 - CW / 2]] }); }
  // the fallen: spread out from the house, more of them in front, where they slid
  for (let n = 0; n < ALL - stand;) {
    const a = r() * Math.PI * 2, d = 5 + Math.pow(r(), .8) * 26, X = Math.cos(a) * d * 1.3, Z = Z0 + Math.sin(a) * d * .75 - 3;
    if (Math.abs(X) < -x0 + bx + 3 && Math.abs(Z - Z0) < CW / 2 + 2.5) continue;
    if (Z < -15 || Z > 26 || Math.abs(X) > 34) continue;
    const rot = r() * Math.PI, y = .02 + r() * .3, c = Math.cos(rot), s = Math.sin(rot), corner = (u, v) => [X + c * u - s * v, y, Z + s * u + c * v];
    out.push({ up: false, q: [corner(-CW / 2, -CH / 2), corner(CW / 2, -CH / 2), corner(CW / 2, CH / 2), corner(-CW / 2, CH / 2)], lift: y }); n++;
  }
  for (const c of out) c.depth = c.q.reduce((s, p) => s + P(p)[2], 0) / 4 - (c.up ? .5 : 0) - (c.lift ?? 0);
  return out.sort((a, b) => b.depth - a.depth);
}

const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };

/* The legal pad, painted once: yellow, ruled, with its red margin and a curl of shadow under it. */
function pad(k) {
  return k.canvas(560, 520, (g, w, h) => {
    g.fillStyle = 'rgba(40,20,5,.35)'; g.filter = k.blur(10); g.fillRect(18, 22, w - 30, h - 24); g.filter = 'none';
    g.fillStyle = k.ramp(g, 0, 0, w, h, [[0, '#fff6b8'], [1, '#f2e08a']]); g.fillRect(6, 6, w - 30, h - 30);
    g.fillStyle = '#7a1c1c'; g.fillRect(6, 6, w - 30, 30);
    g.strokeStyle = 'rgba(70,110,170,.5)'; g.lineWidth = 1.4; for (let y = 80; y < h - 30; y += 34) { g.beginPath(); g.moveTo(6, y); g.lineTo(w - 24, y); g.stroke(); }
    g.strokeStyle = 'rgba(200,40,40,.6)'; g.lineWidth = 1.6; for (const x of [70, 74]) { g.beginPath(); g.moveTo(x, 36); g.lineTo(x, h - 24); g.stroke(); }
  }, 2);
}

const TABLE = `
vec4 pixel(vec2 p){
  float gr=n(vec2(p.x*.004+n(p*.003)*1.6,p.y*.045))*.6+n(vec2(p.x*.01,p.y*.16))*.4, ring=fract(gr*5.+p.y*.002);
  vec3 c=mix(vec3(.36,.18,.07),vec3(.62,.36,.16),gr); c=mix(c,c*.78,smoothstep(.4,.5,ring)*smoothstep(.62,.5,ring));    /* teak */
  c=over(c,at(cards,p)); c=over(c,at(notes,p));
  float a=p.x*.42+p.y, b=p.x-p.y*.35;
  float win=smoothstep(300.,460.,a)*smoothstep(1560.,1420.,a)*smoothstep(-330.,-180.,b)*smoothstep(1180.,1020.,b);     /* the window's light on the table */
  float s=fract(a/150.+.3), slat=smoothstep(.0,.08,s)*smoothstep(.80,.72,s);                                             /* cut by the blinds' slats */
  c*=mix(vec3(.40,.36,.36),mix(vec3(.66,.60,.56),vec3(1.16,1.06,.92),slat),win);
  c*=1.+.35*win*exp(-pow(length((p-vec2(540.,820.))*vec2(.0025,.0055)),2.));                                          /* where the sun falls fullest: on the house */
  c*=1.-.35*smoothstep(500.,0.,p.y);                                                                                    /* the far end of the table, in the room's shade */
  return vec4(c,1.); }`;

export function setup(k) { const odds = k.stat('rams_playoff_odds'); return { odds, back: back(k), cards: cards(k, odds), pad: pad(k) }; }

export function draw(k, t, s) {
  const { odds } = s, g = k.layer('cards'), type = k.layer('type'), img = s.back;
  // shadows first, all of them, on the table
  g.fillStyle = 'rgba(25,10,0,.42)';
  for (const c of s.cards) { if (!c.up && c.lift < .05) continue; poly(g, c.q.map((q) => P(ground(q)))); g.fill(); }
  for (const c of s.cards) {
    const q = c.q.map(P), [a, b, , d] = q;
    g.save(); g.setTransform((b[0] - a[0]) / img.w, (b[1] - a[1]) / img.w, (d[0] - a[0]) / img.h, (d[1] - a[1]) / img.h, a[0], a[1]);
    g.drawImage(img, 0, 0, img.w, img.h); g.restore();
    poly(g, q);                                                                                  // the faces turned to the sun catch it; the rest are darker
    if (c.up && (c.side < 0 || c.flat)) { g.fillStyle = 'rgba(255,214,140,.22)'; g.fill(); } else { g.fillStyle = `rgba(10,5,20,${c.up ? .38 : .2})`; g.fill(); }
    if (!c.up) { g.strokeStyle = 'rgba(255,250,235,.5)'; g.lineWidth = .8; poly(g, q); g.stroke(); }
    else { g.strokeStyle = c.side < 0 || c.flat ? 'rgba(255,236,190,.95)' : 'rgba(255,236,190,.35)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(...q[2]); g.lineTo(...q[3]); g.stroke(); g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[3]); g.stroke(); }     // the edges that catch the sun
  }

  // the legal pad, lying at an angle in front, with the notes in marker
  g.save(); g.translate(40, 1010); g.rotate(-.07); g.transform(1, 0, -.08, .9, 0, 0); g.drawImage(s.pad, 0, 0, 560, 520); g.restore();
  const on = (f) => { type.save(); type.translate(40, 1010); type.rotate(-.07); type.transform(1, 0, -.08, .9, 0, 0); f(); type.restore(); };
  on(() => {
    k.text(type, 'RAMS', 100, 200, { font: 'number', size: 190, color: '#0b2470' });
    k.text(type, 'playoff hopes still standing?', 104, 268, { font: 'label', size: 44, color: '#0b2470', fit: 400 });
  });

  // a gold note stuck to the table with the number
  type.save(); type.translate(630, 250); type.rotate(.05); type.transform(1, 0, .06, .92, 0, 0);
  type.fillStyle = 'rgba(40,20,5,.4)'; type.filter = k.blur(9); type.fillRect(12, 18, 310, 300); type.filter = 'none';
  type.fillStyle = k.ramp(type, 0, 0, 310, 300, [[0, '#ffd45a'], [1, '#f0b41a']]); type.fillRect(0, 0, 310, 300);
  type.fillStyle = 'rgba(255,255,255,.22)'; type.fillRect(0, 0, 310, 42);
  k.text(type, k.say('{}%', odds), 155, 168, { font: 'number', size: 160, color: '#0b2470', align: 'center', fit: 270 });
  k.text(type, 'chance to make', 155, 220, { font: 'label', size: 38, color: '#0b2470', align: 'center' });
  k.text(type, 'the playoffs', 155, 268, { font: 'label', size: 38, color: '#0b2470', align: 'center' });
  type.restore();

  const view = k.pass(TABLE, { cards: g, notes: type }, { to: 'scene' });
  k.finish([view], { print: .3, paper: .2, grain: .035, vignette: .35, glow: .12, from: .85 });
}
