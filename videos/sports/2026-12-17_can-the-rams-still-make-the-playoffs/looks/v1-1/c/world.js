/* Lights on the palm. A December night in LA, looking up a tall palm with the full moon behind its crown. Someone wrapped the
   trunk in a string of 100 old Christmas bulbs, and only the ones nearest the plug still burn: as many as the playoff odds.
   Rows of skinny palms on the hills behind, the city's glow on the horizon, and the lettering in neon.
   Room for the camera: up the trunk past the dead bulbs to the moon, or down the cord to the plug and out along the street. */
const W = 1080, H = 1920, HZ = 1520, BULBS = 100, TURNS = 8.5;
const MOON = [330, 430, 132];
/* The trunk: from its foot (u = 0) to the crown (u = 1). */
const trunkY = (u) => 1660 - u * 1190, trunkX = (u) => 400 - 110 * Math.pow(Math.max(0, u), 1.5) + 14 * Math.sin(u * 4), trunkR = (u) => 52 - 22 * u;
const COLORS = ['#ff4a4a', '#3ad07a', '#ffb43a', '#4a8cff', '#ff7ad0'];
const bulbAt = (i) => { const u = .25 + .62 * i / BULBS, f = i / BULBS * TURNS * Math.PI * 2 + .4; return { u, f, x: trunkX(u) + Math.sin(f) * trunkR(u) * 1.06, y: trunkY(u) - Math.cos(f) * trunkR(u) * .24, near: Math.cos(f) > -.05, side: Math.sin(f) }; };

/* A feathery frond: an arching stem with leaflets that hang from it. */
function frond(g, k, x, y, ang, len, droop, seed, color, rim) {
  const r = k.rng(seed), dx = Math.cos(ang), dy = Math.sin(ang), at = (s) => [x + dx * len * s, y + dy * len * s + droop * len * s * s];
  const leaf = new Path2D(); let [px, py] = at(0);
  leaf.moveTo(px, py - 3); for (let s = .02; s <= 1; s += .02) { const [qx, qy] = at(s); leaf.lineTo(qx, qy - 3 * (1 - s)); } for (let s = 1; s >= 0; s -= .02) { const [qx, qy] = at(s); leaf.lineTo(qx, qy + 3 * (1 - s)); } leaf.closePath();
  const stem = new Path2D(); stem.moveTo(...at(0)); for (let s = .02; s <= 1; s += .02) stem.lineTo(...at(s));
  for (let s = .07; s < 1; s += .034) {
    const [ax, ay] = at(s), [bx, by] = at(s + .01), tx = bx - ax, ty = by - ay, m = Math.hypot(tx, ty) || 1, L = len * .34 * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.1)), .6) * (.8 + r() * .35);
    for (const side of [-1, 1]) {
      const a = Math.atan2(ty, tx) + side * (.55 + r() * .25), ex = ax + Math.cos(a) * L * .8, ey = ay + Math.sin(a) * L * .8 + L * .7, wv = 3.2;
      leaf.moveTo(ax, ay); leaf.quadraticCurveTo(ax + Math.cos(a) * L * .55, ay + Math.sin(a) * L * .55 - wv, ex, ey); leaf.quadraticCurveTo(ax + Math.cos(a) * L * .5 + wv, ay + Math.sin(a) * L * .5 + wv * 2, ax + tx / m * 9, ay + ty / m * 9); leaf.closePath();
    }
  }
  g.fillStyle = color; g.fill(leaf);
  if (rim) { g.strokeStyle = rim; g.lineWidth = 1.6; g.save(); g.translate(-1.5, -1.5); g.stroke(stem); g.restore(); }
}
/* A skinny far palm in silhouette. */
function farPalm(g, k, x, base, h, seed, color) {
  const r = k.rng(seed), lean = (r() - .5) * 40; g.strokeStyle = color; g.lineWidth = Math.max(2, h / 90); g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x + lean * .2, base - h * .5, x + lean, base - h); g.stroke();
  for (let i = 0; i < 9; i++) frond(g, k, x + lean, base - h, -Math.PI * (.05 + .9 * i / 8) + (r() - .5) * .2, h * (.16 + r() * .06), .9, seed * 10 + i, color, null);
}

function hills(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(9);
    k.land(g, (x) => HZ - 150 + k.hill(x, 2, 70), 0, W, H, '#1d1d48');
    for (let i = 0; i < 260; i++) { const x = r() * W, y = HZ - 150 + k.hill(x, 2, 70) + 6 + r() * 160; g.fillStyle = k.alpha(r() < .7 ? '#ffd08a' : '#ffffff', .35 + r() * .5); g.fillRect(x, y, 2, 2); }
    k.mist(g, HZ - 260, HZ, '#4a3a6a', .55);
    for (let i = 0; i < 22; i++) farPalm(g, k, 20 + i * 50 + r() * 20, HZ - 60 + r() * 20, 160 + r() * 140, 30 + i, '#262458');
    k.land(g, (x) => HZ - 40 + k.hill(x, 6, 18), 0, W, H, '#14143a');
    for (let i = 0; i < 12; i++) farPalm(g, k, 30 + i * 96 + r() * 30, HZ, 300 + r() * 220, 60 + i, '#121236');
    for (let i = 0; i < 120; i++) { const x = r() * W, y = HZ - 20 + r() * 50; g.fillStyle = k.alpha('#ffcf8a', .4 + r() * .6); g.fillRect(x, y, 3, 2); }
  }, 1);
}
function trunk(k) {
  return k.canvas(W, H, (g) => {
    const side = (s) => { const p = []; for (let u = -.3; u <= 1.001; u += .01) p.push([trunkX(u) + s * trunkR(u), trunkY(u)]); return p; };
    const a = side(-1), b = side(1), p = new Path2D(); a.forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q))); for (let i = b.length - 1; i >= 0; i--) p.lineTo(...b[i]); p.closePath();
    g.fillStyle = '#1a1626'; g.fill(p);
    g.save(); g.clip(p);
    for (let u = -.3; u <= 1; u += .002) { const x = trunkX(u), y = trunkY(u), r = trunkR(u); g.fillStyle = k.ramp(g, x - r, 0, x + r, 0, [[0, '#4a4a78'], [.25, '#2a2840'], [.7, '#16121e'], [1, '#0c0a12']]); g.fillRect(x - r - 2, y - 4, r * 2 + 4, 4); }   // moonlight from the upper left
    const rr = k.rng(4);
    for (let u = -.3; u <= 1; u += .008 + rr() * .012) { const x = trunkX(u), y = trunkY(u), r = trunkR(u), a0 = rr() * .5; g.strokeStyle = k.alpha('#06040a', .3 + rr() * .35); g.lineWidth = 1 + rr() * 2.2; g.beginPath(); g.ellipse(x, y, r, r * .2, 0, a0, Math.PI - rr() * .5); g.stroke(); if (rr() < .6) { g.strokeStyle = k.alpha('#8a8ac0', .22); g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y - 2.5, r, r * .2, 0, Math.PI * .6, Math.PI * .92); g.stroke(); } }
    g.restore();
    k.stipple(g, k.rng(5), 50000, () => [.5, '#000000', .25]);
  }, 2);
}
function crown(k) {
  return k.canvas(W, 900, (g) => {
    const cx = trunkX(1), cy = trunkY(1), r = k.rng(12), dark = '#080816', rim = k.alpha('#d8dcff', .5);
    for (let i = 0; i < 5; i++) { const a = Math.PI * (.4 + .2 * i / 4) + (r() - .5) * .2; frond(g, k, cx + (r() - .5) * 24, cy + 6, a, 90 + r() * 40, .15, 100 + i, '#18121c', null); }   // dry fronds hanging under it
    for (let i = 0; i < 15; i++) { const a = -Math.PI * (-.08 + 1.16 * i / 14) + (r() - .5) * .14, up = Math.sin(a) < -.6; frond(g, k, cx, cy, a, (up ? 280 : 350) + r() * 90, up ? .7 : 1.1, 200 + i, dark, rim); }
    g.fillStyle = '#0c0a16'; g.beginPath(); g.ellipse(cx, cy + 4, 30, 20, 0, 0, 7); g.fill();
  }, 2);
}

export function setup(k) { return { odds: k.stat('rams_playoff_odds'), hills: hills(k), trunk: trunk(k), crown: crown(k) }; }

const NIGHT = `
vec3 sky(vec2 p){ float q=clamp(p.y/hz,0.,1.); vec3 c=mix(vec3(.018,.024,.085),vec3(.075,.07,.20),smoothstep(.0,.6,q)); c=mix(c,vec3(.36,.18,.30),smoothstep(.62,.95,q)); c=mix(c,vec3(.85,.42,.30),smoothstep(.9,1.02,q)*.8);
  vec2 g=floor(p/5.); c+=step(.9965,h(g))*(1.-q)*(.6+.4*sin(t*2.5+h(g+2.)*50.))*smoothstep(.5,.1,length(fract(p/5.)-.5))*.9;
  float d=length(p-moon.xy); c+=vec3(.75,.78,1.)*exp(-max(0.,d-moon.z)/160.)*.35; c+=vec3(.5,.55,.9)*exp(-max(0.,d-moon.z)/520.)*.15;
  if(d<moon.z){ float m=.86+.1*fb(p*.018)-.12*smoothstep(.0,.55,fb(p*.009+4.)); c=vec3(1.,.97,.88)*m*(1.-.25*smoothstep(moon.z*.6,moon.z,d)); }
  float w=fb(vec2(p.x*.002+t*.01,p.y*.012)); c=mix(c,vec3(.16,.13,.30),smoothstep(.55,.8,w)*.5*smoothstep(.3,.8,q)); return c; }
vec4 pixel(vec2 p){
  vec3 c=sky(p); c=over(c,at(far,p)); c=over(c,at(tree,p));
  c+=at(glow,p).rgb; c=over(c,at(bulbs,p));
  vec4 ne=at(neon,p); float halo=0.; for(int i=0;i<12;i++){ float a=float(i)*.5236; halo+=at(neon,p+vec2(cos(a),sin(a))*14.).a+at(neon,p+vec2(cos(a),sin(a))*30.).a*.6; } halo/=19.;
  c+=neonc*halo*.75*(.94+.06*sin(t*31.)); c=over(c,ne); c=over(c,at(type,p));
  return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { odds } = s, far = k.layer('far'), tree = k.layer('tree'), glow = k.layer('glow'), bulbs = k.layer('bulbs'), neon = k.layer('neon'), type = k.layer('type');
  far.drawImage(s.hills, 0, 0, W, H);
  const sway = Math.sin(t * .7) * 4;
  const cord = (g, near) => { g.strokeStyle = '#0a1a10'; g.lineWidth = 3.4; g.beginPath(); let on = false; for (let i = -4; i <= BULBS * 10; i++) { const b = bulbAt(i / 10), v = b.near === near; if (v && !on) { g.moveTo(b.x, b.y); on = true; } else if (v) g.lineTo(b.x, b.y); else on = false; } g.stroke(); };
  const bulb = (g, b, i, on) => {
    const len = 38 * (.55 + .45 * Math.abs(b.side)), dir = b.side >= 0 ? 1 : -1, a = Math.atan2(-.55, dir * (.35 + Math.abs(b.side))), c = COLORS[i % COLORS.length], fl = on ? .9 + .1 * Math.sin(t * 9 + i * 1.7) : 0;
    g.save(); g.translate(b.x, b.y); g.rotate(a);
    g.fillStyle = '#0e2416'; g.fillRect(-2, -6, 9, 12);
    const p = new Path2D(); p.moveTo(6, -7); p.quadraticCurveTo(len * .7, -10, len, 0); p.quadraticCurveTo(len * .7, 10, 6, 7); p.closePath();
    g.fillStyle = on ? k.ramp(g, 6, 0, len, 0, [[0, k.blend(c, '#000000', .15)], [.5, k.blend(c, '#fff6d8', .22 * fl)], [1, c]]) : k.blend(c, '#04040a', .9); g.fill(p);
    if (!on) { g.strokeStyle = k.alpha('#c8ccff', .22); g.lineWidth = 1.2; g.beginPath(); g.moveTo(10, -5); g.quadraticCurveTo(len * .6, -7.5, len * .85, -2.5); g.stroke(); }    // the moon on cold glass
    g.restore();
    if (on) { const q = k.ball(glow, b.x, b.y, 74, [[0, k.alpha(c, .3 * fl)], [.3, k.alpha(c, .1 * fl)], [1, k.alpha(c, 0)]], b.x, b.y); glow.fillStyle = q; glow.fillRect(b.x - 84, b.y - 84, 168, 168); }
  };
  const lit = odds.value, all = Array.from({ length: BULBS }, (_, i) => bulbAt(i));
  glow.globalCompositeOperation = 'lighter';
  cord(tree, false); all.forEach((b, i) => !b.near && bulb(tree, b, i, i < lit));
  tree.drawImage(s.trunk, 0, 0, W, H);
  tree.save(); tree.translate(trunkX(1), trunkY(1)); tree.rotate(sway * .004); tree.drawImage(s.crown, -trunkX(1), -trunkY(1), W, 900); tree.restore();
  glow.globalCompositeOperation = 'lighter';
  cord(bulbs, true); all.forEach((b, i) => b.near && bulb(bulbs, b, i, i < lit));
  // warm light that the burning bulbs throw on the trunk
  const mid = bulbAt(lit / 2);
  glow.save(); glow.filter = k.blur(40); glow.fillStyle = k.alpha('#ff9a4a', .16); glow.beginPath(); glow.ellipse(mid.x, mid.y, 150, 120, 0, 0, 7); glow.fill(); glow.restore();
  // the cord down the trunk to the plug at its foot
  bulbs.strokeStyle = '#0a1a10'; bulbs.lineWidth = 3.4; bulbs.beginPath(); bulbs.moveTo(all[0].x, all[0].y); bulbs.bezierCurveTo(all[0].x + 40, all[0].y + 120, trunkX(0) + 70, trunkY(0) - 60, trunkX(0) + 130, 1700); bulbs.stroke();

  const flick = (q) => (t > q && t < q + .06 ? .35 : 1);                    // an old neon tube catches
  k.text(neon, 'RAMS', 718, 760, { font: 'number', size: k.fill('RAMS', 470), align: 'center', color: '#ffe9a8', opacity: flick(1.37) });
  k.text(type, 'STILL A PLAYOFF SHOT?', 718, 832, { font: 'label', size: 38, align: 'center', color: '#c8ccff', track: .08, fit: 470 });
  k.text(neon, k.say('{}%', odds), 728, 1262, { font: 'number', size: 200, align: 'center', color: '#fff0b0', fit: 440 });
  k.text(type, 'chance to make the playoffs', 728, 1338, { font: 'label', size: 36, align: 'center', color: '#ffd8a0', fit: 440 });
  const view = k.pass(NIGHT, { far, tree, glow, bulbs, neon, type, hz: HZ, moon: MOON, neonc: '#ffb43a' }, { to: 'scene' });
  k.finish([view], { print: .25, paper: .15, grain: .035, vignette: .4, glow: .4, from: .78 });
}
