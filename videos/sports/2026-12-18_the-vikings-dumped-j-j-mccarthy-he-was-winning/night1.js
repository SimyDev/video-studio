/* The first hour: the diner of the storyboard, the pawnshop behind its counter, an empty theatre, and the archive under it. */
import * as frame from './looks/v1-1/a/diner.js';
import { BONE, DUST, FLAKES, GOLD, INK, at, ball, beam, blt, box, foot, glow, him, io, lamp, limb, line, lit, oval, person, poly, put, range, seat, shade, sheet, soft, stand, tec } from './brush.js';

/* ============ 1. The all-night diner, as in the first frame ============ */
const NIGHT = `vec4 pixel(vec2 p){ float q=clamp(p.y/1150.,0.,1.); vec3 c=mix(vec3(.160,.110,.275),vec3(.400,.285,.560),smoothstep(0.,.5,q)); c=mix(c,vec3(.66,.44,.50),smoothstep(.35,1.,q)*.8);
  float w=fb(vec2(p.x*.0024+t*.012,p.y*.0062)); c=mix(c,c*.52,smoothstep(.44,.66,w)*.75); c+=vec3(.16,.10,.16)*smoothstep(.62,.40,w)*(1.-q*.6); return vec4(c,1.); }`;
const SNOWFALL = `${FLAKES}
vec4 pixel(vec2 p){ vec2 d=(p-vec2(430.,880.))/vec2(760.,430.); float near=exp(-dot(d,d)); vec3 glow=vec3(1.,.62,.24)*near*.20*(.75+.5*fb(p*.006+vec2(t*.05,0.)));
  float s=snowing(p); vec3 tint=mix(vec3(.62,.54,.80),vec3(1.,.86,.60),clamp(near*1.6,0.,1.)); float a=s*(.40+.55*near); return vec4(glow+tint*a,a*.9); }`;
/** The diner without its words and its sky, for tonight and for the morning after. */
export function street(c, s, g, near, { drift, man = true }) {
  const { k, t } = c, X = 40, set = (q, par, to = g, x = -X, y = 0) => to.drawImage(q, x - drift * par + 10 * par, y, q.w, q.h);
  set(s.city[0], .3, g, -120, 0); set(s.city[1], .6, g, -190, 60);
  { const x = 1052 - drift * .7, q = g.createRadialGradient(x, 822, 2, x, 822, 150); q.addColorStop(0, 'rgba(255,226,160,.95)'); q.addColorStop(.1, 'rgba(255,190,90,.6)'); q.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = '#0d0917'; g.fillRect(x - 3, 830, 6, 330); g.fillStyle = q; g.fillRect(x - 150, 670, 300, 300); }
  set(s.street, 1); set(s.room, .9); if (man) set(s.guests, .96); set(s.front, 1);
  near.save(); near.filter = k.blur(5); near.drawImage(s.post, -122 - drift * 2.4, -10, 260, 1960); near.restore();
}
export const sleuth = (c, s, near, x, y, z = .98) => { near.save(); near.translate(x, y + 3 * Math.sin(c.t * 1.1)); near.drawImage(s.tec, -410 * z, -160 * z, 820 * z, 1120 * z); near.drawImage(s.seams, -410 * z, -160 * z, 820 * z, 1120 * z); near.restore(); };
export const diner = {
  prepare: frame.prepare,
  draw(c, s) {
    const { k, t, u } = c, drift = u * 5, g = c.L('g'), near = c.L('near'), type = c.L('type'); street(c, s, g, near, { drift });
    const on = .93 + .07 * Math.sin(t * 9) * Math.sin(t * 2.3), size = k.fill('VIKINGS', 862);
    c.sign(type, 'VIKINGS', 506, 440, { size, halo: 34, opacity: on, edgeWidth: 7, color: k.ramp(type, 0, -170, 0, 10, [[0, '#fff6da'], [.5, '#ffd27a'], [1, '#f39a2c']]) });
    c.text(type, 'GAVE UP ON J.J. McCARTHY', 506, 556, { size: k.fill('GAVE UP ON J.J. McCARTHY', 846), color: BONE });
    const flash = k.hit(t, c.cue.fifth, 3); if (flash > .02) { type.save(); type.shadowColor = `rgba(255,170,60,${flash})`; type.shadowBlur = 40 * k.scale; }
    c.text(type, k.say('FOR A {}TH-ROUND PICK', k.stat('trade_pick_round')), 506, 616, { size: 49, color: k.blend(GOLD, '#fff6da', flash), track: .02 }); if (flash > .02) type.restore();
    sleuth(c, s, near, 936 - drift * 1.7, 1262);
    return { layers: [c.P('sky', NIGHT, {}, .5), 'g', 'type', 'near', c.P('air', SNOWFALL)], vignette: .5, glow: .42 };
  },
};

/* ============ 2. The pawnshop: a brass scale with the sandwich in one pan, and him in the other ============ */
const hook = (g, x, y, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, w * 2, 0, 7); g.stroke(); };
const WARES = [
  (g, r, c, h) => { oval(g, c, 0, -46, 44, 44); oval(g, h, 0, -46, 34, 34); line(g, c, 4, 0, -46, 0, -68); line(g, c, 4, 0, -46, 14, -40); box(g, c, -30, -8, 60, 8); },                              // a clock
  (g, r, c, h) => { poly(g, c, -26, 0, -34, -50, -12, -84, 12, -84, 34, -50, 26, 0); line(g, h, 3, 18, -74, 30, -50, 24, -6); },                                                                        // a vase
  (g, r, c, h) => { for (let i = 0, x = -44; i < 6; i++) { const w = 11 + r() * 8, y = 66 + r() * 34; box(g, i % 2 ? c : '#4a1c1a', x, -y, w, y); box(g, h, x + 2, -y + 10, w - 4, 3); x += w + 1; } },                  // books
  (g, r, c, h) => { box(g, c, -52, -74, 104, 74, [30, 30, 4, 4]); for (let i = 0; i < 5; i++) box(g, h, -34 + i * 9, -56, 4, 36); oval(g, h, 30, -42, 12, 12); oval(g, h, 30, -16, 5, 5); },             // a radio
  (g, r, c, h) => { limb2(g, c, 10, -50, -30, 30, -30); poly(g, c, 30, -36, 62, -56, 62, -4, 30, -24); for (const x of [-18, -4, 10]) line(g, h, 4, x, -30, x, -58); line(g, h, 2.5, -46, -33, 30, -33); },     // a trumpet
  (g, r, c, h) => { box(g, c, -5, -70, 10, 70); box(g, c, -24, -8, 48, 8); poly(g, h, -14, -70, 14, -70, 30, -112, -30, -112); },                                                                          // a lamp
  (g, r, c, h) => { path2(g, c, 'M-30 0C-52 -10 -48 -46 -24 -52C-18 -66 -16 -70 -7 -74L-5 -170L5 -170L7 -74C16 -70 18 -66 24 -52C48 -46 52 -10 30 0Z'); oval(g, '#12080e', 0, -44, 10, 10); line(g, h, 1.5, -2, -164, -2, -14); line(g, h, 1.5, 2, -164, 2, -14); },   // a guitar
  (g, r, c, h) => { box(g, c, -44, -92, 88, 92, 4); box(g, h, -36, -84, 72, 76, 2); oval(g, c, 0, -56, 16, 20); box(g, c, -24, -38, 48, 30, [20, 20, 0, 0]); },                                            // a portrait
];
const limb2 = (g, color, w, ...xy) => line(g, color, w, ...xy), path2 = (g, color, d) => { g.fillStyle = color; g.fill(new Path2D(d)); };
const GLOOM = `${DUST}
vec4 pixel(vec2 p){ vec2 d=(p-vec2(540.,700.))/vec2(560.,620.); float l=exp(-dot(d,d)); float s=smoothstep(.45,.8,fb(p*.004+vec2(t*.03,-t*.05))); vec3 c=vec3(1.,.62,.26)*l*(.10+.16*s)+vec3(1.,.84,.5)*dust(p)*l*.5; return vec4(c,0.); }`;
export const pawnshop = {
  prepare(k) {
    const s = {};
    s.back = sheet(k, (g) => {
      const r = k.rng(8), q = g.createRadialGradient(540, 640, 60, 540, 700, 900); for (const [a, c] of [[0, '#d98a3a'], [.35, '#9a4c20'], [.7, '#4a1e18'], [1, '#170a14']]) q.addColorStop(a, c); g.fillStyle = q; g.fillRect(-100, -60, 1280, 2040);
      for (let x = -100; x < 1180; x += 62) { g.fillStyle = 'rgba(40,14,14,.35)'; g.fillRect(x, -60, 4, 1300); g.fillStyle = 'rgba(255,190,100,.06)'; g.fillRect(x + 5, -60, 3, 1300); }
      for (const [y, z] of [[560, .86], [742, .95], [944, 1.05], [1150, 1.12]]) {
        for (let x = -70; x < 1160;) { const kind = r() * WARES.length | 0, far = Math.abs(x - 540) / 620, body = k.blend('#5a2418', '#170a14', far * .9), hi = k.blend('#f0b252', '#5a2a18', Math.min(1, far * 1.15)); at(g, x + 50, y, z * (.86 + r() * .2), 0, (w) => WARES[kind](w, r, body, hi)); x += (kind === 6 ? 104 : 116) * z + r() * 14; }
        g.fillStyle = k.ramp(g, -60, 0, 1140, 0, [[0, '#1a0b12'], [.5, '#c87a34'], [1, '#1a0b12']]); g.fillRect(-100, y, 1280, 7); g.fillStyle = 'rgba(14,6,12,.7)'; g.fillRect(-100, y + 7, 1280, 16);
      }
      const haze = g.createRadialGradient(540, 760, 40, 540, 760, 560); haze.addColorStop(0, 'rgba(255,176,80,.50)'); haze.addColorStop(1, 'rgba(120,40,30,0)'); g.fillStyle = haze; g.fillRect(-100, -60, 1280, 1300);
      k.stipple(g, r, 160000, (x, y) => [.30, '#12070f', .30]);
    });
    /* the sign over the counter, like the one on the diner */
    s.board = sheet(k, (g) => {
      for (const x of [190, 830]) { line(g, '#12070f', 8, x, -60, x, 180); line(g, '#c98a3c', 2, x - 3, -60, x - 3, 180); }
      box(g, '#0d0612', 86, 168, 848, 262, 20); g.fillStyle = k.ramp(g, 0, 170, 0, 430, [[0, '#4a3778'], [.15, '#2c1f50'], [.85, '#1a1232'], [1, '#100a1e']]); g.beginPath(); g.roundRect(96, 178, 828, 242, 14); g.fill(); g.strokeStyle = '#c98a3c'; g.lineWidth = 3; g.beginPath(); g.roundRect(110, 192, 800, 214, 8); g.stroke();
      k.stipple(g, k.rng(4), 60000, () => [.25, '#0b0812', .3]);
    });
    s.counter = sheet(k, (g) => {
      const r = k.rng(9); g.fillStyle = k.ramp(g, 0, 1186, 0, 1250, [[0, '#fff0c4'], [.12, '#e09a44'], [.6, '#7a3a1c'], [1, '#3a1818']]); g.fillRect(-100, 1186, 1280, 70); g.fillStyle = '#1a0b12'; g.fillRect(-100, 1250, 1280, 800);
      for (const x of [-60, 320, 700]) { g.fillStyle = k.ramp(g, 0, 1270, 0, 1600, [[0, '#6a3a1e'], [.4, '#2c1420'], [1, '#150912']]); g.fillRect(x, 1270, 360, 330); g.fillStyle = 'rgba(90,30,40,.8)'; g.fillRect(x + 14, 1440, 332, 150); for (let i = 0; i < 4; i++) { const X = x + 60 + i * 78, Y = 1420; line(g, '#c98a3c', 2, X, 1330, X, Y - 26); oval(g, '#c98a3c', X, Y, 26, 26); oval(g, '#f6e2b4', X, Y, 20, 20); line(g, '#2a1016', 3, X, Y, X + 4, Y - 13); line(g, '#2a1016', 3, X, Y, X + 9, Y + 3); } g.save(); g.globalCompositeOperation = 'lighter'; poly(g, 'rgba(255,220,170,.09)', x + 40, 1270, x + 130, 1270, x + 20, 1600, x - 0, 1600); poly(g, 'rgba(255,220,170,.06)', x + 190, 1270, x + 230, 1270, x + 110, 1600, x + 80, 1600); g.restore(); box(g, '#8a4a22', x - 12, 1262, 14, 360); }
      g.fillStyle = '#c98a3c'; g.fillRect(-100, 1258, 1280, 6); g.fillStyle = k.ramp(g, 0, 1600, 0, 1900, [[0, '#4a2018'], [.06, '#1c0d14'], [1, '#0b0610']]); g.fillRect(-100, 1600, 1280, 420); shade(g, 540, 1200, 260, 12, .65, 9); k.stipple(g, r, 120000, () => [.3, '#0b0610', .3]);
    });
    const brass = { body: '#5a2c14', dim: '#b9742a', edge: '#ffe6ac', to: [-6, -4], soft: 2.6, size: 1.5 };
    s.post = lit(k, 420, 720, (g) => { g.translate(210, 60); g.fillRect(-13, 0, 26, 560); for (const y of [40, 250, 470]) { g.beginPath(); g.ellipse(0, y, 25, 14, 0, 0, 7); g.fill(); } g.beginPath(); g.arc(0, -18, 27, 0, 7); g.fill(); g.beginPath(); g.moveTo(-24, 560); g.bezierCurveTo(-40, 590, -150, 590, -160, 628); g.lineTo(160, 628); g.bezierCurveTo(150, 590, 40, 590, 24, 560); g.fill(); }, brass);
    s.arm = lit(k, 760, 120, (g) => { g.translate(380, 60); g.beginPath(); g.moveTo(-300, -7); g.quadraticCurveTo(-120, -30, 0, -26); g.quadraticCurveTo(120, -30, 300, -7); g.lineTo(300, 8); g.quadraticCurveTo(110, 12, 0, 26); g.quadraticCurveTo(-110, 12, -300, 8); g.fill(); for (const x of [-300, 300]) { g.beginPath(); g.arc(x, 0, 15, 0, 7); g.fill(); } g.beginPath(); g.arc(0, 0, 33, 0, 7); g.fill(); }, brass);
    s.pan = lit(k, 360, 90, (g) => { g.translate(180, 20); g.beginPath(); g.ellipse(0, 0, 150, 13, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-146, 2); g.bezierCurveTo(-110, 62, 110, 62, 146, 2); g.fill(); }, brass);
    s.blt = k.canvas(260, 220, (g) => { g.translate(130, 205); g.scale(1.12, 1.12); blt(g, k.rng(4)); }, 2); s.ball = k.canvas(260, 180, (g) => ball(g, 130, 96, 104, -.35), 2);
    s.balls = lit(k, 420, 420, (g) => { g.lineWidth = 14; g.beginPath(); g.moveTo(420, 40); g.lineTo(60, 40); g.stroke(); for (const [x, y] of [[80, 140], [250, 140], [165, 290]]) { g.fillRect(x - 5, 40, 10, y - 60); g.beginPath(); g.arc(x, y, 64, 0, 7); g.fill(); } }, { body: '#7a3e14', dim: '#d08a30', edge: '#ffe2a0', to: [-10, -2], soft: 3, size: 1 });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), near = c.L('near'), type = c.L('type'); c.cam.z = 1.02 + .035 * k.ease(u, 0, 3.4); c.cam.cy = 820;
    c.view(g, .55, (g) => put(g, s.back)); c.view(g, .8, (g) => put(g, s.board));
    /* the sandwich weighs more */
    const q = k.out(t, cue.blt, .9), sway = Math.sin(t * 2.1) * .018 * (1 - q * .6) + Math.sin((t - cue.blt) * 9) * .05 * k.hit(t, cue.blt, 2.6), turn = k.mix(.11, -.17, q) + sway, X = 540, Y = 556, A = 300;
    c.view(g, 1, (g) => {
      put(g, s.counter); g.drawImage(s.post, X - 210, Y - 60, 420, 720);
      for (const m of [-1, 1]) {
        const x = X + m * A * Math.cos(turn), y = Y + m * A * Math.sin(turn), swing = turn * 90 * -1 * .2 + Math.sin(t * 1.7 + m) * 3, px = x + swing, py = y + 322;
        shade(g, px, 1204, 130, 9, .35, 10); for (const d of [-140, 140]) { line(g, '#2a1016', 5, x, y + 6, px + d, py); line(g, '#e0a24a', 2, x, y + 6, px + d - 1, py); }
        g.drawImage(s.pan, px - 180, py - 20, 360, 90); if (m < 0) g.drawImage(s.blt, px - 130, py - 203, 260, 220); else g.drawImage(s.ball, px - 130, py - 160, 260, 180); line(g, '#ffe2a0', 2, x, y + 6, px, py - (m < 0 ? 208 : 150));
      }
      g.save(); g.translate(X, Y); g.rotate(turn); g.drawImage(s.arm, -380, -60, 760, 120); g.restore();
    });
    c.ink(type, 'TRADED AWAY', 510, 276, { size: k.fill('TRADED AWAY', 700), opacity: lamp(t, cue.traded - .06) });
    c.sign(type, 'FOR A BLT', 510, 366, { size: 84, opacity: lamp(t, cue.away - .05), halo: 26, edgeWidth: 4 });
    c.view(near, 2.2, (g) => { g.filter = k.blur(7); g.drawImage(s.balls, 800, -70 + 4 * Math.sin(t * 1.3), 420, 420); g.fillStyle = '#0b0610'; for (const x of [-30, 40]) g.fillRect(x, 0, 20, 1920); g.fillStyle = '#b9742a'; g.fillRect(57, 0, 3, 1920); });
    return { layers: ['g', c.P('air', GLOOM, {}, .5), 'type', 'near'], vignette: .55, glow: .34 };
  },
};

/* ============ 3. An empty theatre. One spotlight, and a footlight for every start in New York: the wins are lit ============ */
const drape = (k, g, x0, x1, y0, y1, n, dark = 0) => { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + i * w; g.fillStyle = k.ramp(g, x, 0, x + w, 0, [[0, k.blend('#1a0812', INK, dark)], [.35, k.blend('#6a1a2c', INK, dark)], [.6, k.blend('#a82e3c', INK, dark)], [.8, k.blend('#5a1426', INK, dark)], [1, k.blend('#14060e', INK, dark)]]); g.fillRect(x, y0, w + 1, y1 - y0); } };
const SPOT = `${DUST}
vec4 pixel(vec2 p){ vec2 a=vec2(905.,-70.), b=vec2(540.,1108.), d=normalize(b-a), q=p-a; float along=dot(q,d), side=abs(q.x*d.y-q.y*d.x), wide=14.+along*.175; float l=smoothstep(wide,wide*.72,side)*smoothstep(-10.,90.,along)*smoothstep(1330.,1120.,along)*on;
  float m=.55+.6*fb(vec2(side*.012+3.,along*.004-t*.12)); vec3 c=vec3(1.,.87,.62)*l*(.30*m*(1.15-along/1600.)); c+=vec3(1.,.9,.66)*dust(p)*l*.9; return vec4(c,0.); }`;
export const stage = {
  prepare(k) {
    const s = {};
    s.back = sheet(k, (g) => {
      const r = k.rng(12); g.fillStyle = k.ramp(g, 0, 0, 0, 1000, [[0, '#0b0714'], [.6, '#1a1030'], [1, '#2c1a44']]); g.fillRect(-100, -60, 1280, 2040);
      for (let x = -100; x < 1180; x += 160) { g.fillStyle = 'rgba(125,105,163,.06)'; g.fillRect(x, -60, 80, 1060); } for (const y of [320, 660]) { g.fillStyle = 'rgba(8,4,14,.5)'; g.fillRect(-100, y, 1280, 5); }
      for (const x of [250, 300, 820]) { line(g, '#0a0611', 5, x, -60, x + 6, 900); oval(g, '#0a0611', x + 6, 900, 13, 24); }      // ropes with their sandbags
      k.stipple(g, r, 120000, () => [.35, '#0b0812', .4]);
    }, 1);
    s.floor = sheet(k, (g) => {
      const r = k.rng(13); g.fillStyle = k.ramp(g, 0, 990, 0, 1236, [[0, '#3a1c24'], [1, '#6a3420']]); g.fillRect(-100, 990, 1280, 250); for (let i = -14; i <= 14; i++) { line(g, 'rgba(14,6,14,.65)', 3, 540 + i * 62, 990, 540 + i * 104, 1240); } for (let i = 0; i < 40; i++) { const a = -14 + r() * 28, y = 1000 + r() * 220; line(g, 'rgba(255,190,120,.10)', 2, 540 + a * (62 + (y - 990) * .168), y, 540 + a * (62 + (y - 960) * .168), y + 30); }
      /* the edge of the stage */
      g.fillStyle = k.ramp(g, 0, 1236, 0, 1330, [[0, '#d08a44'], [.06, '#7a3a1c'], [.3, '#2c1218'], [1, '#12070f']]); g.fillRect(-100, 1236, 1280, 110); g.fillStyle = '#e0a24a'; g.fillRect(-100, 1238, 1280, 3); for (let x = -80; x < 1180; x += 120) { g.strokeStyle = 'rgba(224,162,74,.28)'; g.lineWidth = 3; g.strokeRect(x, 1262, 96, 54); }
      g.fillStyle = '#0b0610'; g.fillRect(-100, 1342, 1280, 640); k.stipple(g, r, 110000, (x, y) => [.3, '#0b0812', .35]);
    });
    s.pool = sheet(k, (g) => {
      soft(g, 5, (g) => { const q = g.createRadialGradient(540, 1108, 10, 540, 1108, 300); q.addColorStop(0, 'rgba(255,236,186,1)'); q.addColorStop(.6, 'rgba(255,200,120,.85)'); q.addColorStop(1, 'rgba(240,150,70,.55)'); g.save(); g.translate(0, 1108 * .74); g.scale(1, .26); g.fillStyle = q; g.beginPath(); g.arc(540, 1108, 296, 0, 7); g.fill(); g.restore(); });
      soft(g, 4, (g) => { g.fillStyle = 'rgba(58,20,26,.86)'; g.save(); g.translate(540, 1112); g.transform(1, 0, 1.0, -.30, 0, 0); g.scale(1, -1); him(g); g.restore(); }); for (const [x, y, q] of [[470, 1150, .4], [520, 1136, .3]]) { g.fillStyle = 'rgba(90,36,30,.5)'; foot(g, x, y, .26, q, x < 500, .5); }
    });
    s.him = person(k, him, 1.12, { body: '#150a1a', dim: '#7a3a28', edge: '#fff0c4', to: [6, -6] });
    s.frame = sheet(k, (g) => {
      const r = k.rng(14); for (const m of [0, 1]) { g.save(); if (m) { g.translate(1080, 0); g.scale(-1, 1); } drape(k, g, -100, 190, -60, 1230, 6); g.fillStyle = k.ramp(g, -100, 0, 190, 0, [[0, 'rgba(11,8,18,.75)'], [1, 'rgba(11,8,18,0)']]); g.fillRect(-100, -60, 290, 1290); box(g, '#c98a3c', -100, 1206, 292, 9); for (let x = -96; x < 190; x += 11) line(g, '#b9742a', 4, x, 1214, x + 1, 1234); g.restore(); }
      /* the scallops along the top, with gold fringe */
      for (let i = 0; i < 5; i++) { const x = -90 + i * 252, w = 252; g.save(); g.beginPath(); g.moveTo(x, -60); g.lineTo(x, 96); g.quadraticCurveTo(x + w / 2, 262, x + w, 96); g.lineTo(x + w, -60); g.clip(); drape(k, g, x, x + w, -60, 270, 5); g.fillStyle = k.ramp(g, 0, -60, 0, 220, [[0, 'rgba(11,8,18,.85)'], [1, 'rgba(11,8,18,.1)']]); g.fillRect(x, -60, w, 340); g.restore(); g.strokeStyle = '#c98a3c'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, 96); g.quadraticCurveTo(x + w / 2, 262, x + w, 96); g.stroke(); for (let j = 0; j <= 22; j++) { const q = j / 22, X = x + w * q, Y = 96 + 2 * q * (1 - q) * 166 + 3; line(g, '#b9742a', 4, X, Y, X, Y + 19); } }
      k.stipple(g, r, 150000, () => [.28, '#0b0812', .35]);
    });
    s.shell = lit(k, 110, 70, (g) => { g.beginPath(); g.moveTo(8, 62); g.bezierCurveTo(10, 2, 100, 2, 102, 62); g.fill(); }, { body: '#2a1218', dim: '#8a4a22', edge: '#ffd27a', to: [0, -5], size: 1.5 });
    s.rows = sheet(k, (g) => { for (const [y, z, dx, c0, c1] of [[1480, 1, 0, '#7a2232', '#2a0c18'], [1740, 1.35, -90, '#3a1020', '#100610']]) for (let i = -1; i < 10; i++) { const x = dx + i * 138 * z, w = 124 * z; g.fillStyle = k.ramp(g, 0, y - 120 * z, 0, y + 60 * z, [[0, '#e0903c'], [.05, c0], [1, c1]]); g.beginPath(); g.roundRect(x, y - 118 * z, w, 420, [48 * z, 48 * z, 0, 0]); g.fill(); g.strokeStyle = 'rgba(11,6,16,.55)'; g.lineWidth = 4; g.beginPath(); g.roundRect(x + 13 * z, y - 100 * z, w - 26 * z, 400, [36 * z, 36 * z, 0, 0]); g.stroke(); } k.stipple(g, k.rng(15), 90000, () => [.35, '#0b0812', .4]); }, 1);
    s.man = lit(k, 320, 340, (g) => { g.translate(160, 220); g.scale(1.35, 1.35); seat(true)(g); }, { body: '#0a0611', dim: '#4a1c22', edge: '#ffc45c', to: [3, -6], size: 1.5 });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), type = c.L('type'), near = c.L('near'), on = Math.max(.1, lamp(t, cue.crazy)), w = k.stat('nyg_wins'), l = k.stat('nyg_losses'), n = w.value + l.value; c.cam.z = 1.0 + .05 * k.ease(u, -.3, 3.4); c.cam.cy = 1000;
    c.view(g, .5, (g) => put(g, s.back)); c.view(g, 1, (g) => { put(g, s.floor); g.save(); g.globalAlpha = on; put(g, s.pool); g.restore(); if (on < 1) g.globalAlpha = .35 + .65 * on; stand(g, s.him, 540, 1112); g.globalAlpha = 1; });
    const gap = 112; range(n).forEach((i) => { const x = 540 + (i - (n - 1) / 2) * gap, won = i < w.value, q = won ? lamp(t, cue.now + i * .12) : 0; c.view(g, 1.1, (g) => { if (q) { beam(k, g, x, 1236, 26, x, 1010, 78, '#ffb94a', .42 * q, 0, 8); glow(k, g, x, 1240, 80, '#ffc860', .75 * q); } g.drawImage(s.shell, x - 55, 1196, 110, 70); if (q) oval(g, `rgba(255,246,216,${q})`, x, 1234, 30, 11); }); });
    c.view(g, 1.25, (g) => put(g, s.frame));
    const a = lamp(t, cue.now - .04); c.sign(type, k.say('{}-{}', w, l), 510, 560, { size: 300, opacity: a, halo: 40, edgeWidth: 8 }); c.ink(type, 'AS A GIANTS STARTER', 510, 640, { size: 56, opacity: lamp(t, cue.kind) });
    c.view(near, 1.7, (g) => { g.drawImage(s.man, 190, 1290 + 2 * Math.sin(t * 1.2), 320, 340); put(g, s.rows); });
    return { layers: ['g', c.P('beam', SPOT, { on }, .5), 'type', 'near'], vignette: .5, glow: .4 };
  },
};

/* ============ 4. The archive under the stage. A torch finds his drawer ============ */
const COLS = 9, ROWS = 13, FLOOR = 1500;
const lean = (y) => 1.16 - .36 * (FLOOR - y) / 1500, X0 = (x, y) => 540 + (x - 540) * lean(y);       // the wall of drawers leans away from you, up to the ceiling
const TORCH = `${DUST}
vec4 pixel(vec2 p){ vec2 q=(p-spot)/vec2(430.,400.); float l=exp(-pow(dot(q,q),1.3)); vec2 a=from, d=normalize(spot-a), v1=p-a; float along=dot(v1,d), side=abs(v1.x*d.y-v1.y*d.x), reach=length(spot-a); float ray=smoothstep(1.,.3,side/(10.+along*.42))*smoothstep(0.,60.,along)*smoothstep(reach*1.1,reach*.3,along);
  vec3 c=vec3(1.,.80,.46)*(l*.16+ray*.20*(.6+.7*fb(p*.006-vec2(t*.05))))+vec3(1.,.86,.6)*dust(p)*(l+ray)*.6; return vec4(c,.80*(1.-l)*(1.-.5*ray)); }`;
export const archive = {
  prepare(k) {
    const s = {}, r = k.rng(21), high = range(ROWS).map((i) => 146 - i * 5.4); let y = FLOOR; s.rows = high.map((h) => { const b = y; y -= h; return [y, b]; });
    s.wall = sheet(k, (g) => {
      g.fillStyle = '#0c1216'; g.fillRect(-100, -60, 1280, 2040);
      s.rows.forEach(([a, b], j) => { for (let i = -1; i <= COLS; i++) { const x = -20 + i * 124, w = 124, p = 5, q = (X, Y) => [X0(X, Y), Y], tone = k.blend('#3f7266', '#1f3f44', r()); poly(g, k.ramp(g, 0, a, 0, b, [[0, k.blend(tone, '#d8e0b0', .18)], [.12, tone], [1, k.blend(tone, '#0c1216', .5)]]), ...q(x + p, a + p), ...q(x + w - p, a + p), ...q(x + w - p, b - p), ...q(x + p, b - p));
        const cx = X0(x + w / 2, (a + b) / 2), cy = (a + b) / 2, z = lean(cy); box(g, '#c9a15a', cx - 34 * z, cy - 32 * z, 68 * z, 32 * z, 3); box(g, '#f2e4c6', cx - 29 * z, cy - 28 * z, 58 * z, 24 * z, 2); g.fillStyle = 'rgba(40,30,50,.6)'; g.fillRect(cx - 20 * z, cy - 21 * z, (22 + r() * 18) * z, 3.4); g.fillRect(cx - 20 * z, cy - 13 * z, (14 + r() * 22) * z, 3.4); g.strokeStyle = '#d9ad62'; g.lineWidth = 6 * z; g.beginPath(); g.arc(cx, cy + 14 * z, 15 * z, .1, Math.PI - .1); g.stroke(); } });
      g.fillStyle = k.ramp(g, 0, FLOOR, 0, 1980, [[0, '#0c0a12'], [.1, '#3a3040'], [1, '#120c1a']]); g.fillRect(-100, FLOOR, 1280, 500); for (let i = -9; i < 10; i++) line(g, 'rgba(8,5,14,.6)', 3, 540 + i * 130, FLOOR, 540 + i * 300, 1980); for (const yy of [1570, 1680, 1830]) line(g, 'rgba(8,5,14,.6)', 3, -100, yy, 1180, yy); for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(246,220,180,.34)'; foot(g, 620 + (i % 2) * 60 - i * 30, 1545 + i * 70, .5 + i * .13, .22, i % 2 === 0, .55); }
      k.stipple(g, r, 220000, () => [.26, '#0b0812', .34]);
    }, 1.5);
    s.ladder = lit(k, 520, 1640, (g) => { limb(g, 22, 60, 1610, 190, 20); limb(g, 22, 260, 1610, 350, 20); for (let i = 1; i < 17; i++) { const q = i / 17; limb(g, 15, 60 + 130 * q, 1610 - 1590 * q, 260 + 90 * q, 1610 - 1590 * q); } }, { body: '#150c14', dim: '#5a3420', edge: '#e8b060', to: [6, -2], size: 1.25 });
    s.tec = lit(k, 420, 560, (g) => { g.translate(170, 500); g.scale(1.45, 1.45); tec(g); limb(g, 19, 34, -198, 74, -190, 104, -216); g.fillRect(96, -232, 36, 15); }, { body: '#0a0611', dim: '#4a3040', edge: '#ffd27a', to: [6, -3], size: 2 });
    s.plate = k.canvas(560, 380, (g) => {
      box(g, '#16292c', 6, 6, 548, 368, 8); g.fillStyle = k.ramp(g, 0, 10, 0, 370, [[0, '#9ac0a0'], [.05, '#4f8676'], [.6, '#2c5a54'], [1, '#17343a']]); g.beginPath(); g.roundRect(12, 12, 536, 356, 6); g.fill(); box(g, '#7a4a1c', 66, 34, 428, 226, 10); box(g, '#f0c878', 70, 36, 420, 220, 8); g.fillStyle = k.ramp(g, 80, 40, 480, 250, [[0, '#fffaec'], [1, '#ead7b0']]); g.fillRect(84, 48, 392, 196); g.strokeStyle = 'rgba(160,60,50,.5)'; g.lineWidth = 2; g.strokeRect(94, 58, 372, 176);
      g.strokeStyle = '#4a2c14'; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.moveTo(196, 292); g.quadraticCurveTo(280, 364, 364, 292); g.stroke(); g.strokeStyle = '#f0c060'; g.lineWidth = 14; g.stroke(); g.strokeStyle = '#fff0c4'; g.lineWidth = 4; g.beginPath(); g.moveTo(198, 288); g.quadraticCurveTo(280, 356, 362, 288); g.stroke(); k.stipple(g, k.rng(6), 60000, () => [.22, '#16292c', .25]); }, 2);
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), over = c.L('over'), type = c.L('type'), find = k.move(t, c.start - .1, .62), from = [300, 690], spot = [k.mix(250, 600, find) + 8 * Math.sin(t * 1.4), k.mix(1150, 690, find) + 6 * Math.sin(t * 1.9)]; c.cam.z = 1.02 + .04 * k.ease(u, 0, 2); c.cam.y = k.mix(26, 0, k.out(u, -.3, 1.2)); c.cam.cx = 600; c.cam.cy = 740;
    c.view(g, 1, (g) => put(g, s.wall));
    /* his drawer comes out at you */
    const q = k.out(t, cue.ten - .3, .42), hole = [548, 664, 100, 72], end = [336, 560, 540, 366], P = hole.map((v, i) => k.mix(v, end[i], q));
    c.view(over, 1.1, (g) => {
      if (q > 0) {
        shade(g, 610, P[1] + P[3] + 50 * q, P[2] * .52, 40 * q, .7, 24); poly(g, '#0c1216', hole[0], hole[1], hole[0] + hole[2], hole[1], P[0] + P[2], P[1], P[0], P[1]); poly(g, '#17343a', hole[0], hole[1], P[0], P[1], P[0], P[1] + P[3], hole[0], hole[1] + hole[3]);
        for (let i = 0; i < 16; i++) { const z = i / 15, a = k.mix(hole[0] + 4, P[0] + 14, z), b = k.mix(hole[0] + hole[2] - 4, P[0] + P[2] - 14, z), yy = k.mix(hole[1], P[1], z) - 2; box(g, i % 3 ? '#d8b476' : '#f2e4c6', a, yy - 34 * z * q, b - a, 60 * z * q + 4); g.fillStyle = 'rgba(60,30,20,.45)'; g.fillRect(a, yy + 22 * z * q, b - a, 3); }
        /* the folder with the year on its tab */
        const up = k.out(t, cue.y24 - .2, .45); if (up > 0) { const y = P[1] - 122 * up; box(g, '#8a5a28', 400, y - 4, 330, 180, [16, 16, 0, 0]); g.fillStyle = k.ramp(g, 0, y, 0, y + 150, [[0, '#f0cf8e'], [1, '#c9954e']]); g.beginPath(); g.roundRect(404, y, 322, 180, [14, 14, 0, 0]); g.fill(); }
        g.drawImage(s.plate, P[0], P[1], P[2], P[3]);
      }
    });
    if (q >= 1) { const d = { color: '#24102c' }; c.view(type, 1.1, (g) => { c.text(g, k.say('{}TH', k.stat('draft_pick')), 606, 735, { ...d, size: 136 }); c.text(g, 'OVERALL PICK', 606, 784, { ...d, size: 42, track: .03 }); }); }
    { const up = k.out(t, cue.y24 - .2, .45); if (up > .95) c.view(type, 1.1, (g) => c.text(g, k.say('{} DRAFT', k.stat('draft_year')), 565, 498, { size: 46, color: '#3a1420' })); }
    const near = c.L('near'); c.view(near, 1.35, (g) => { g.drawImage(s.ladder, -30, 120, 520, 1640); g.drawImage(s.tec, 30, 452 + 3 * Math.sin(t * 1.6), 420, 560); });
    return { layers: ['g', 'over', c.P('torch', TORCH, { spot, from }, .5), 'type', 'near'], vignette: .4, glow: .3 };
  },
};
