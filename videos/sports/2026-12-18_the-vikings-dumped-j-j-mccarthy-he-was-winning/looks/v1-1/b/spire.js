/* Above the clouds, the next sunrise. The mast on top of the tower has a band for every game: blue for a win, red for a loss, and one
   that is half and half. He sits on the highest one, with his bare feet over the edge. */
import { BLUE, CORAL, CREAM, NAVY, PEACH, RED, SKIN, TEAL, YELLOW, ball, oval, path, plane, round, sheet } from './pen.js';
const MAST = 640, TOP = 760, BAND = 32;

/* Him, sitting, seen from the side, looking left. The seat is on 0, 0. One arm holds the ball up. */
const sitter = (p, w = 5) => {
  const leg = (dx, shade) => { p.fill(`M${-92 + dx} 96C${-96 + dx} 108 ${-124 + dx} 108 ${-132 + dx} 116C${-138 + dx} 126 ${-128 + dx} 130 ${-110 + dx} 130L${-70 + dx} 128C${-60 + dx} 126 ${-58 + dx} 112 ${-62 + dx} 96Z`, SKIN, w, [0, 96, 0, 132, 0, shade]); for (let i = 0; i < 4; i++) p.fill(oval(-131 + dx + i * 2, 119 + i * 3.4, 6 - i * .6, 5), '#ee7a5e', w * .6); p.fill(`M${-92 + dx} 50L${-90 + dx} 102L${-62 + dx} 102L${-58 + dx} 50Z`, SKIN, w, [-92 + dx, 0, -58 + dx, 0, 0, shade]);
    p.fill(`M36 -38L${-62 + dx} -42C${-92 + dx} -42 ${-104 + dx} -26 ${-102 + dx} -4L${-98 + dx} 62L${-52 + dx} 62L${-54 + dx} 6L40 4Z`, '#f1dcb4', w, [-100, 0, 40, 0, 0, shade]); p.line(`M${-99 + dx} 48L${-53 + dx} 48`, 3.4); p.line(`M${-60 + dx} 2C${-66 + dx} -6 ${-72 + dx} -8 ${-80 + dx} -8`, 3.2); };
  leg(26, .95); p.fill('M18 -126C-24 -142 -66 -186 -92 -246L-66 -260C-44 -212 -14 -178 24 -160Z', '#2f66cc', w, [-40, -200, -10, -140, 0, .6]); p.line('M-89 -238L-63 -251', 3.2); leg(0, .5);
  p.fill('M44 4C56 -40 58 -92 44 -130C30 -150 -6 -150 -18 -132C-32 -96 -26 -44 -14 -6C0 8 30 10 44 4Z', BLUE, w, [-30, 0, 50, 0, 0, .9]); p.tint('M-16 -18C4 -10 32 -10 48 -18L45 0C30 8 0 6 -13 -6Z', RED); p.line('M-17 -20C4 -12 32 -12 48 -20', 3.2);
  p.fill('M20 -126C44 -118 46 -74 36 -30L58 -8L46 6L14 -16C4 -50 2 -100 20 -126Z', BLUE, w, [0, 0, 50, 0, .1, .8]); p.fill(oval(56, -2, 12, 10), SKIN, w);
  p.fill('M-12 -146C-6 -126 26 -126 36 -144C30 -160 -4 -160 -12 -146Z', '#1b4699', w); p.fill('M-22 -196C-24 -190 -32 -182 -34 -176L-24 -172C-26 -160 -20 -148 -4 -146C22 -144 38 -160 38 -186C38 -206 -18 -212 -22 -196Z', SKIN, w, [-30, 0, 38, 0, 0, .7]); p.fill(oval(20, -178, 7, 10), SKIN, w * .7); p.tint(oval(-14, -184, 3.4, 4.6), NAVY); p.line('M-22 -160C-16 -156 -10 -156 -5 -160', 3); p.tint('M26 -192L38 -192L36 -164L28 -166Z', '#7a4a28');
  p.fill('M-26 -194C-32 -250 44 -252 42 -194Z', RED, w, [-26, 0, 42, 0, 0, .85]); p.line('M2 -234C-4 -220 -6 -212 -6 -202M20 -234C24 -220 26 -212 26 -202', 2.6); p.fill(round(-32, -206, 78, 19, 9), CREAM, w, [-32, 0, 46, 0, 0, .5]); p.fill(oval(8, -242, 14), CREAM, w);
  ball(p, -92, -292, 46, -.5, w * .8); p.fill('M-94 -248C-106 -258 -104 -278 -92 -281C-76 -284 -62 -272 -65 -256Z', SKIN, w); p.line('M-97 -272L-82 -271M-98 -263L-84 -262', 2.6);
};

export function prepare(k) {
  const s = { win: k.stat('nyg_team_wins'), loss: k.stat('nyg_team_losses'), tie: k.stat('nyg_team_ties') }, r = k.rng(23), w = s.win.value, d = s.tie.value, n = w + d + s.loss.value; s.n = n;
  /* the rest of the city: only its tops come through */
  const deco = (p, x, y, z, color, ink, tall) => { const c = (a, b, h, dots = [-a, 0, a, 0, 0, .55]) => p.fill(round(-a, b, a * 2, h, 0), color, 4.5, dots, ink); p.at(x, y, z, () => { c(118, 210, 900); for (let i = -4; i <= 4; i++) p.line(`M${i * 24} 226L${i * 24} 900`, 6, ink); c(88, 110, 110); for (let i = -3; i <= 3; i++) p.line(`M${i * 23} 122L${i * 23} 206`, 5, ink); c(56, 40, 74); for (let i = -1; i <= 1; i++) p.line(`M${i * 26} 52L${i * 26} 108`, 5, ink); p.fill('M-40 42C-34 0 -12 -20 0 -44C12 -20 34 0 40 42Z', color, 4.5, [-40, 0, 40, 0, 0, .6], ink); p.line(`M0 -44L0 ${-120 - tall}`, 6, ink); }); };
  s.far = sheet(k, 1240, 1200, (p) => { for (const [x, y, z, c, t] of [[84, 420, .50, '#f2a58c', 20], [300, 350, .62, '#e8968a', 70], [1010, 290, .70, '#dd8a8c', 40], [560, 470, .46, '#f4ae92', 0], [900, 450, .44, '#f2a58c', 10], [1170, 440, .5, '#f2a58c', 30], [430, 500, .36, '#f7b89a', 30]]) deco(p, x, y, z, c, '#b8647a', t); });
  /* the tower itself, all arches and steps */
  s.tower = sheet(k, 900, 1300, (p) => {
    const steel = '#dfe7f2', arch = (a, y, h, color) => { p.fill(`M${-a} ${y + h}L${-a} ${y + a * .9}C${-a} ${y - a * .25} ${a} ${y - a * .25} ${a} ${y + a * .9}L${a} ${y + h}Z`, color, 6, [-a, 0, a, 0, 0, .75]); };
    p.fill(round(-262, 560, 524, 800, 0), '#5f7fb8', 7, [-262, 0, 262, 0, .05, .85]); for (let x = -220; x <= 220; x += 63) { p.fill(round(x - 17, 590, 34, 800, 0), '#2c4272', 4.5); for (let y = 606; y < 1300; y += 52) if (r() < .4) p.tint(round(x - 14, y, 28, 34, 2), '#ffd86b'); p.line(`M${x + 31} 566L${x + 31} 1300`, 5); }
    arch(238, 330, 240, steel); arch(196, 222, 340, '#c3d0e4'); arch(150, 128, 430, steel); arch(106, 54, 500, '#c3d0e4'); arch(64, -4, 560, steel);
    for (const [a, y] of [[217, 330], [173, 222], [128, 128], [85, 54]]) for (let i = 0; i < 7; i++) { const q = Math.PI * (.10 + .80 * i / 6), X = -Math.cos(q) * a, Y = y + a * .92 - Math.sin(q) * a * .80; p.at(X, Y, a / 217 * .5 + .42, () => p.fill('M-13 13L0 -17L13 13Z', i < 4 ? '#ffd86b' : '#f0a33c', 4.5), q - Math.PI / 2); }
    for (let i = -2; i <= 2; i++) p.line(`M${i * 22} 150L${i * 19} 60`, 4); p.fill(round(-250, 548, 500, 26, 3), CREAM, 6, [-250, 0, 250, 0, 0, .7]); p.fill(round(-40, -22, 80, 26, 4), CREAM, 6, [-40, 0, 40, 0, 0, .7]);
  }, { ox: 450, oy: 40 });
  /* the mast: a band for every game, from the top down */
  s.wide = (i) => 34 + i * 2.3; s.mast = sheet(k, 260, n * BAND + 80, (p) => { for (let i = 0; i < n; i++) { const a = s.wide(i), b = s.wide(i + 1), y = i * BAND, band = path(-a, y, a, y, b, y + BAND, -b, y + BAND), color = i < w ? BLUE : RED; p.fill(band, color, 5.5, [-b, 0, b, 0, 0, .85]); if (i >= w && i < w + d) p.tint(path(-a + 2, y + 2, a - 2, y + 2, -b + 2, y + BAND - 2), BLUE); p.tint(path(-a + 5, y + 5, -a + 13, y + 5, -b + 13, y + BAND - 5, -b + 5, y + BAND - 5), i < w + d ? '#8fb4f2' : '#ffa88a'); for (const x of [-.4, .4]) p.line(oval(a * x, y + BAND / 2, 2.4), 2.4); } p.fill(round(-74, -16, 148, 20, 5), CREAM, 5.5, [-74, 0, 74, 0, 0, .7]); }, { ox: 130, oy: 30, size: 1.5 });
  s.him = sheet(k, 400, 560, (p) => sitter(p, 5), { ox: 220, oy: 370, size: 1.7 });
  /* a steel eagle at the corner of the tower next door */
  s.eagle = sheet(k, 620, 900, (p) => { const c = '#2c3f6e'; p.fill('M-40 900L-40 250C30 214 120 206 196 232L300 900Z', c, 9, [0, 0, 300, 0, .3, 1]); for (let i = 0; i < 6; i++) p.line(`M${-40} ${330 + i * 84}C60 ${296 + i * 84} 150 ${300 + i * 84} ${214 + i * 13} ${336 + i * 84}`, 7, '#8fa8dc');
    p.fill('M-40 250C-40 120 60 40 190 46C290 52 360 96 404 168C418 196 414 226 396 238C384 214 362 204 336 206C330 250 290 276 236 280C150 286 40 284 -40 300Z', c, 9, [0, 40, 0, 290, .1, 1]); p.fill('M300 122C350 118 392 144 406 176C420 206 412 230 396 240C384 216 362 204 334 206C318 196 300 160 300 122Z', '#c3d0e4', 8, [300, 0, 410, 0, 0, .7]); p.line('M336 172C356 170 374 176 388 190', 5); p.fill(oval(262, 130, 20, 15, .2), YELLOW, 7); p.tint(oval(267, 130, 7), NAVY); p.line('M214 104C244 92 276 96 300 116', 10); for (const [a, b] of [[60, 110], [20, 160], [-10, 214]]) p.line(`M${a} ${b}C${a + 60} ${b - 26} ${a + 120} ${b - 16} ${a + 168} ${b + 20}`, 7, '#8fa8dc'); p.line('M60 70C120 46 200 46 262 66', 5, '#ffc08a'); }, { ox: 40, size: 1.25 });
  /* clouds: rows of balls, drawn as one */
  s.row = [[1112, 34, '#ffe3c6', '#d38f8c', 3, .22, 1], [1270, 50, '#ffeedb', '#b57a8c', 4, .34, 2], [1560, 66, '#fff8ec', '#7d6893', 5, .46, 3], [1800, 92, '#fffaf0', '#4d4a78', 6, .6, 4]].map(([y, a, color, ink, line, shade, j]) => { const q = k.rng(40 + j), list = [], curl = [];
    /* heaps: a big ball in the middle and smaller ones down its sides */
    for (let x = -220; x < 1340; x += a * (2.3 + q() * 1.3)) { const up = a * (1.15 + q() * .75), n = 3 + (q() * 2 | 0); for (let i = -n; i <= n; i++) { const d = Math.abs(i) / n, size = up * (1 - .62 * d) * (.86 + q() * .3); list.push([x + i * a * .62, y + a * .9 * d ** 1.5 - up * .25 * (1 - d), size]); } curl.push([x - up * .2, y - up * .18, up * .58], [x + up * .75, y + up * .34, up * .36]); }
    return { color, ink, line, shade, y, a, list, curl }; });
  return s;
}

const SKY = `vec4 pixel(vec2 p){ float q=clamp(p.y/1120.,0.,1.); vec3 c=mix(vec3(.16,.42,.66),vec3(.42,.70,.78),smoothstep(0.,.34,q)); c=mix(c,vec3(1.,.82,.56),smoothstep(.26,.66,q)); c=mix(c,vec3(1.,.54,.40),smoothstep(.62,1.,q)); vec2 d=p-sun; float far=length(d), a=atan(d.y,d.x); float ray=step(.5,fract(a*14./6.28318+t*.006)); c=mix(c,mix(c,vec3(1.,.93,.66),.42),ray*smoothstep(980.,240.,far)); for(int i=0;i<3;i++) c=mix(c,vec3(1.,.90,.58),smoothstep(3.,-3.,far-(236.+float(i)*62.+4.*sin(t+float(i))))*.30); c=mix(c,vec3(1.,.97,.80),smoothstep(2.,-2.,far-186.)); return vec4(c*(.96+.07*fb(p*.009)),1.); }`;
const WARM = `vec4 pixel(vec2 p){ float far=length(p-sun), g=exp(-far/330.)*.42; g+=.34*smoothstep(760.,1180.,p.y); return vec4(vec3(1.,.76,.55)*g,g*.9); }`;

export function draw(k, t, s, t0) {
  const u = t - t0, sun = [246, 968 - u * 5], far = plane(k, 'b3far'), mid = plane(k, 'b3mid'), near = plane(k, 'b3near'), type = k.layer('b3type'), write = { font: 'number', align: 'left' }, foot = TOP + s.n * BAND;
  const cloud = (to, c, slide) => { to.puff(c.list.map(([x, y, a]) => [x + slide, y, a]), c.color, c.line, [sun[0], c.y - c.a, sun[0] + 260, c.y + c.a * 4.4, 0, c.shade], c.ink, c.y + c.a * .6); for (const [x, y, a] of c.curl) to.line(`M${x + slide - a} ${y + a * .25}A${a} ${a} 0 0 1 ${x + slide + a * .35} ${y - a * .9}`, c.line * .7, c.ink); };
  far.lay(s.far, -70 - u * 2, 560); cloud(far, s.row[0], u * 3);
  cloud(mid, s.row[1], u * 5 - 60); mid.lay(s.tower, MAST - 450, foot - 40 + 22); mid.lay(s.mast, MAST - 130, TOP - 30); mid.lay(s.him, MAST + 18 - 220, TOP - 14 - 370);
  cloud(near, s.row[2], u * 8 - 20); cloud(near, s.row[3], u * 12 + 90); near.lay(s.eagle, -120 - u * 4, 1480, 1.12);

  k.text(type, 'GIANTS', 60, 232, { ...write, size: 106, color: CREAM, edge: NAVY, edgeWidth: 7 }); k.text(type, k.say('{}-{}-{}', s.win, s.loss, s.tie), 60, 398, { ...write, size: 210, color: YELLOW, edge: NAVY, edgeWidth: 8, fit: 540 }); k.text(type, 'TOP OF THE', 62, 486, { ...write, size: 60, color: NAVY }); k.text(type, 'NFC EAST', 62, 554, { ...write, size: 60, color: NAVY });
  const w = s.win.value, d = s.tie.value, tag = (a, b, words, color, size) => { const y0 = TOP + a * BAND, y1 = TOP + b * BAND, X = MAST + s.wide(s.n) + 26; mid.line(`M${X - 12} ${y0 + 5}L${X} ${y0 + 5}L${X} ${y1 - 5}L${X - 12} ${y1 - 5}`, 6); k.text(type, words, X + 18, (y0 + y1) / 2 + size * .36, { ...write, size, color, edge: CREAM, edgeWidth: 5, fit: 206 }); };
  tag(0, w, k.say('{} WINS', s.win), BLUE, 54); tag(w, w + d, k.say('{} TIE', s.tie), NAVY, 34); tag(w + d, s.n, k.say('{} LOSSES', s.loss), RED, 50);
  return [k.pass(SKY, { sun }, { to: 'b3sky' }), far.print(), k.pass(WARM, { sun }, { to: 'b3warm', size: .5 }), mid.print(), near.print(), 'b3type'];
}
