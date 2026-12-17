/* Name in lights. A snowy night in downtown Cleveland, in front of an old theatre. The marquee has his name on its letter board
   and the pick on the second board, a neon sign over it asks the question, and under the marquee hang its bulbs: one for every
   pick of the draft until his name was called. The street is wet and shows all of it again, upside down.
   Room for the camera: along the facade to more boards (Brady, Purdy), up to the neon, down to the street and its reflection. */
const CX = 525, FX0 = 75, FX1 = 975, FY0 = 470, FY1 = 940, SY1 = 1088, HY = 1252;      // the face of the marquee, its underside, the street
const B1 = [118, 506, 932, 640], B2 = [118, 662, 932, 902];                         // the two letter boards
const side = (y) => [k0(y), 1050 - k0(y)];
function k0(y) { return FX0 + (y - FY1) / (SY1 - FY1) * 70; }

/* The wall: dark red brick, stone pilasters at the sides, a cornice, windows upstairs. Lit warm from the marquee, cold from the left. */
const wall = (k) => k.canvas(1080, 1920, (g) => {
  const r = k.rng(4);
  g.fillStyle = '#1a0a0a'; g.fillRect(0, 0, 1080, HY + 4);
  for (let y = 0, row = 0; y < HY; y += 30, row++) for (let x = (row % 2) * -46; x < 1080; x += 92) {
    g.fillStyle = k.blend(k.blend('#5a2218', '#3a160f', r()), '#6e3020', r() * .3); g.fillRect(x + 2, y + 2, 88, 26);
    g.fillStyle = k.alpha('#000000', .18 + r() * .1); g.fillRect(x + 2, y + 22, 88, 6);
    if (r() < .2) { g.fillStyle = k.alpha('#8a4a34', .3); g.fillRect(x + 6 + r() * 50, y + 4, 10 + r() * 24, 6); }
  }
  // the cornice, and the windows above it
  for (const x of [120, 430, 740]) { g.fillStyle = '#2a1a14'; g.fillRect(x - 8, -10, 236, 190); g.fillStyle = k.ramp(g, 0, 0, 0, 170, [[0, '#2a2030'], [1, '#4a2a26']]); g.fillRect(x, 0, 220, 172); g.fillStyle = k.alpha('#ffb070', .16); g.fillRect(x + 14, 30, 90, 140); g.fillStyle = '#1a1010'; g.fillRect(x + 106, 0, 8, 172); }
  g.fillStyle = k.ramp(g, 0, 182, 0, 214, [[0, '#8a7a68'], [.5, '#c8b49a'], [1, '#4a3a30']]); g.fillRect(0, 184, 1080, 26); g.fillStyle = '#2a1c16'; g.fillRect(0, 210, 1080, 8);
  for (let x = 6; x < 1080; x += 36) { g.fillStyle = '#6a5a4a'; g.fillRect(x, 210, 20, 14); }
  // stone pilasters at the sides, fluted, with the cold light on the left one
  for (const [x0, lit] of [[-10, .9], [1018, .3]]) {
    g.fillStyle = k.ramp(g, x0, 0, x0 + 72, 0, [[0, k.blend('#4a4038', '#9aa4b8', lit * .6)], [.5, '#5a4c40'], [1, '#2a221c']]); g.fillRect(x0, 0, 72, HY);
    for (let f = 0; f < 4; f++) { g.fillStyle = k.alpha('#000000', .3); g.fillRect(x0 + 10 + f * 15, 230, 5, HY - 260); g.fillStyle = k.alpha('#ffffff', .08 * lit); g.fillRect(x0 + 15 + f * 15, 230, 2, HY - 260); }
  }
  // the light: warm from under the marquee, cold from a street lamp on the left, dark at the top
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = k.ramp(g, 0, 0, 0, HY, [[0, k.alpha('#050208', .55)], [.25, k.alpha('#050208', .1)], [1, k.alpha('#050208', 0)]]); g.fillRect(0, 0, 1080, HY);
  g.fillStyle = k.ramp(g, 0, 0, 1080, 0, [[0, k.alpha('#9ab8ff', .16)], [.35, k.alpha('#9ab8ff', 0)], [1, k.alpha('#000000', .25)]]); g.fillRect(0, 0, 1080, HY);
  const warm = g.createRadialGradient(CX, 1000, 40, CX, 1000, 760); warm.addColorStop(0, k.alpha('#ffb070', .55)); warm.addColorStop(1, k.alpha('#ff8040', 0)); g.fillStyle = warm; g.fillRect(0, 0, 1080, HY);
  g.globalCompositeOperation = 'source-over';
  k.stipple(g, r, 120000, (x, y) => [.35, '#120606', .35]);
  // the raceway the neon is mounted on, and the rods that hold the marquee up
  g.fillStyle = k.ramp(g, 0, 330, 0, 350, [[0, '#5a5048'], [1, '#1a1410']]); g.fillRect(150, 332, 760, 14);
  for (const x of [190, 860]) { g.fillStyle = '#2a2420'; g.fillRect(x - 5, 300, 10, 60); }
  for (const [a, b] of [[60, 120], [1020, 930]]) { g.strokeStyle = '#140c0a'; g.lineWidth = 9; g.beginPath(); g.moveTo(a, 250); g.lineTo(b, 440); g.stroke(); g.strokeStyle = k.alpha('#c8a070', .4); g.lineWidth = 2; g.beginPath(); g.moveTo(a + 3, 250); g.lineTo(b + 3, 440); g.stroke(); }
  // the doors under the marquee, lit from inside
  g.fillStyle = '#0a0606'; g.fillRect(150, SY1 - 6, 780, HY - SY1 + 6);
  for (let i = 0; i < 4; i++) { const x = 210 + i * 170; g.fillStyle = k.ramp(g, 0, SY1, 0, HY, [[0, '#ffcf8a'], [.5, '#ff9a4a'], [1, '#7a3a1a']]); g.fillRect(x, SY1 + 18, 150, HY - SY1 - 18); g.fillStyle = '#3a2a1a'; g.fillRect(x + 72, SY1 + 18, 6, HY - SY1); g.fillStyle = k.ramp(g, x, 0, x + 150, 0, [[0, '#8a6a3a'], [.5, '#e8c88a'], [1, '#6a4a2a']]); g.fillRect(x + 50, SY1 + 90, 14, 4); g.fillRect(x + 86, SY1 + 90, 14, 4); g.strokeStyle = '#c8a060'; g.lineWidth = 4; g.strokeRect(x, SY1 + 18, 150, HY - SY1 - 18); }
  for (let i = 0; i < 4; i++) { const x = 210 + i * 170; g.fillStyle = k.alpha('#3a1a08', .35); g.fillRect(x + 8, SY1 + 120, 134, 3); g.fillStyle = k.alpha('#fff0d0', .35); g.beginPath(); g.moveTo(x + 10, SY1 + 24); g.lineTo(x + 40, SY1 + 24); g.lineTo(x + 10, SY1 + 110); g.fill(); }   // glints on the glass
  g.fillStyle = k.ramp(g, 0, HY - 14, 0, HY + 4, [[0, '#6a5a50'], [1, '#2a2220']]); g.fillRect(0, HY - 12, 1080, 16);          // the kerb of the step
});

/* A street lamp close to the lens on the left: dark iron, the cold light that falls on the wall comes from its globe. */
const lamp = (k) => k.canvas(300, 1920, (g) => {
  g.fillStyle = k.ramp(g, 40, 0, 120, 0, [[0, '#06040a'], [.7, '#1a1620'], [1, '#3a3848']]);
  g.beginPath(); g.moveTo(56, 1920); g.lineTo(64, 230); g.lineTo(96, 230); g.lineTo(104, 1920); g.fill();
  for (const y of [420, 1180, 1500]) { g.fillRect(48, y, 64, 22); g.fillRect(54, y + 22, 52, 10); }
  g.fillRect(46, 214, 68, 22); g.beginPath(); g.moveTo(44, 214); g.lineTo(80, 190); g.lineTo(116, 214); g.fill();
  g.strokeStyle = '#100c14'; g.lineWidth = 10; g.beginPath(); g.moveTo(80, 196); g.bezierCurveTo(80, 110, 160, 70, 214, 96); g.stroke();
  g.fillStyle = '#100c14'; g.beginPath(); g.moveTo(178, 92); g.lineTo(250, 92); g.lineTo(234, 120); g.lineTo(194, 120); g.fill();
  g.fillStyle = k.ball(g, 214, 148, 32, [[0, '#ffffff'], [.5, '#dfe8ff'], [1, '#8aa0d0']], 206, 140); g.beginPath(); g.arc(214, 148, 30, 0, 7); g.fill();
  g.fillStyle = k.alpha('#8aa4ff', .5); g.fillRect(100, 240, 3, 1680);              // its lit edge, toward the globe
}, 2);

/* The marquee: a deco crest, an enamel face with brass trim, two white letter boards, and its underside in perspective. */
const marquee = (k) => k.canvas(1080, 1920, (g) => {
  const r = k.rng(9);
  g.save(); g.filter = 'blur(18px)'; g.fillStyle = k.alpha('#000000', .6); g.fillRect(FX0 + 30, FY0 - 10, FX1 - FX0, SY1 - FY0 + 30); g.restore();
  // the crest: steps of enamel with brass edges
  const step = (x0, x1, y0) => { g.fillStyle = k.ramp(g, x0, 0, x1, 0, [[0, '#6a1014'], [.5, '#8a1a1c'], [1, '#4a0a0e']]); g.fillRect(x0, y0, x1 - x0, FY0 - y0 + 2); g.fillStyle = k.ramp(g, 0, y0, 0, y0 + 10, [[0, '#ffe0a0'], [1, '#a8783a']]); g.fillRect(x0 - 4, y0, x1 - x0 + 8, 9); };
  step(FX0 + 40, FX1 - 40, 444); step(CX - 250, CX + 250, 418); step(CX - 140, CX + 140, 390);
  for (let i = -3; i <= 3; i++) { g.fillStyle = k.alpha('#ffd890', .55); g.fillRect(CX + i * 34 - 2, 402, 4, 44); }
  // the face
  g.fillStyle = k.ramp(g, 0, FY0, 0, FY1, [[0, '#7a1418'], [.5, '#5c0c10'], [1, '#3a080a']]); g.fillRect(FX0, FY0, FX1 - FX0, FY1 - FY0);
  g.strokeStyle = k.ramp(g, FX0, FY0, FX1, FY1, [[0, '#fff0c0'], [.3, '#c8903a'], [.6, '#ffd88a'], [1, '#7a5020']]); g.lineWidth = 10; g.strokeRect(FX0 + 5, FY0 + 5, FX1 - FX0 - 10, FY1 - FY0 - 10);
  for (const [x0, y0, x1, y1] of [B1, B2]) {
    g.fillStyle = '#1a0a08'; g.fillRect(x0 - 6, y0 - 6, x1 - x0 + 12, y1 - y0 + 12);
    g.fillStyle = k.ramp(g, 0, y0, 0, y1, [[0, '#fffaf0'], [.6, '#fff2dc'], [1, '#f0dcc0']]); g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const glow = g.createRadialGradient(CX, (y0 + y1) / 2, 20, CX, (y0 + y1) / 2, 520); glow.addColorStop(0, k.alpha('#ffffff', .5)); glow.addColorStop(1, k.alpha('#ffd0a0', 0)); g.fillStyle = glow; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let y = y0 + 14; y < y1; y += 44) { g.fillStyle = k.alpha('#8a7a6a', .35); g.fillRect(x0, y, x1 - x0, 2); }          // the rails the letters hang on
    for (let x = x0 + 150; x < x1; x += 150) { g.fillStyle = k.alpha('#a09080', .25); g.fillRect(x, y0, 2, y1 - y0); }        // seams between the panels
  }
  // snow on the crest and on top of the face
  const cap = (x0, x1, y) => { g.fillStyle = k.ramp(g, 0, y - 16, 0, y + 4, [[0, '#ffffff'], [1, '#c8cce0']]); g.beginPath(); g.moveTo(x0 - 6, y + 4); for (let x = x0; x <= x1; x += 12) g.lineTo(x, y - 6 - 8 * Math.abs(Math.sin(x * .03 + r())) - 4 * r()); g.lineTo(x1 + 6, y + 4); g.fill(); };
  cap(FX0 + 36, FX1 - 36, 444); cap(CX - 250, CX + 250, 418); cap(CX - 140, CX + 140, 390); cap(FX0, FX0 + 40, FY0); cap(FX1 - 40, FX1, FY0);
  // the underside: polished panels in perspective, darker toward the wall
  g.fillStyle = k.ramp(g, 0, FY1, 0, SY1, [[0, '#3a2a22'], [1, '#120a08']]); g.beginPath(); g.moveTo(FX0, FY1); g.lineTo(FX1, FY1); g.lineTo(side(SY1)[1], SY1); g.lineTo(side(SY1)[0], SY1); g.fill();
  g.fillStyle = k.ramp(g, 0, FY1, 0, FY1 + 14, [[0, '#ffe0a0'], [1, '#6a4a20']]); g.fillRect(FX0, FY1 - 6, FX1 - FX0, 12);
  k.stipple(g, r, 90000, (x, y) => [y < FY1 && y > FY0 && !(x > B1[0] && x < B1[2] && y > B1[1] && y < B2[3]) ? .4 : .08, '#1a0404', .4]);
});

/* The neon sign, the bulbs, the snow, and the street that reflects them. */
const STREET = `
vec3 scene(vec2 p){ vec3 c=at(back,p).rgb; c=over(c,at(lit,p)); c=over(c,at(type,p)); return over(c,at(neon,p)); }
vec4 pixel(vec2 p){
  vec3 c;
  if(p.y<hy){ c=scene(p);
    vec3 halo=vec3(0.); float w=0.; for(int i=-4;i<=4;i++) for(int j=-4;j<=4;j++){ vec2 o=vec2(float(i),float(j))*7.; float g=exp(-dot(o,o)/900.); halo+=at(neon,p+o).rgb*g; w+=g; } c+=halo/w*1.6;
  } else {
    float d=p.y-hy, r1=(n(vec2(p.x*.02,d*.08-t*.5))-.5)*(3.+d*.05), r2=(n(vec2(p.x*.004+5.,d*.02))-.5)*18.;
    vec2 q=vec2(p.x+r1+r2*.3, hy-d*1.15-abs(r1)*2.); c=scene(vec2(q.x,max(q.y,0.)))*mix(.55,.12,smoothstep(0.,520.,d));
    float puddle=smoothstep(.45,.6,fb(p*vec2(.004,.012)+2.)); c=mix(c*.3+vec3(.035,.03,.04),c,puddle);
    float bank=smoothstep(.55,.75,fb(vec2(p.x*.006,d*.03)))*smoothstep(90.,0.,d); c=mix(c,mix(vec3(.55,.5,.56),vec3(.95,.86,.8),smoothstep(.6,.9,fb(p*.03))),bank*.85);
    c+=vec3(.06,.05,.06)*smoothstep(.6,.9,n(p*vec2(.02,.004)))*(1.-puddle);
    c+=vec3(.5,.62,.9)*.05*exp(-length((p-vec2(0.,hy+180.))*vec2(1.,2.))/300.);
    float slab=smoothstep(3.,0.,abs(mod(p.x+(p.y-hy)*.9,280.)-140.)) + smoothstep(3.,0.,abs(mod(d*1.6+40.,190.)-95.))*.6; c*=1.-.25*slab*(1.-puddle*.6);
  }
  return vec4(c,1.);
}`;

export function setup(k) { return { wall: wall(k), marquee: marquee(k), lamp: lamp(k) }; }

export function draw(k, t, s) {
  const pick = k.stat('shedeur_draft_pick'), n = pick.value, rows = 6, cols = Math.ceil(n / rows);
  const back = k.layer('back'), lit = k.layer('lit'), type = k.layer('type'), neon = k.layer('neon'), front = k.layer('front');
  back.drawImage(s.wall, 0, 0, 1080, 1920); back.drawImage(s.marquee, 0, 0, 1080, 1920);

  /* the bulbs under the marquee, one per pick. A light runs along them, the way marquee lights chase */
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / cols), col = i % cols, u = (row + .55) / rows, y = FY1 + 10 + (SY1 - FY1 - 22) * (1 - (1 - u) ** 1.35), [a, b] = side(y), x = k.mix(a + 22, b - 22, (col + .5) / cols), rr = k.mix(9.5, 5.5, u);
    const on = .62 + .38 * (.5 + .5 * Math.sin(t * 5 - (col + row * 3) * .55)) ** 3;
    const halo = lit.createRadialGradient(x, y, rr * .4, x, y, rr * 4.2); halo.addColorStop(0, k.alpha('#ffd890', .55 * on)); halo.addColorStop(1, k.alpha('#ff9040', 0)); lit.fillStyle = halo; lit.fillRect(x - rr * 5, y - rr * 5, rr * 10, rr * 10);
    lit.fillStyle = k.ball(lit, x, y, rr, [[0, '#ffffff'], [.4, k.blend('#ffd27a', '#ffffff', on - .5)], [1, '#c86a20']]); lit.beginPath(); lit.arc(x, y, rr, 0, 7); lit.fill();
  }
  /* the neon tube around the face */
  const buzz = .86 + .14 * Math.sin(t * 31) * Math.sin(t * 7.3);
  for (const [w, a, f] of [[16, .35, 10], [6, .95, 0]]) { lit.save(); lit.filter = f ? k.blur(f) : 'none'; lit.strokeStyle = k.alpha(f ? '#ff5a1f' : '#ffd0b0', a * buzz); lit.lineWidth = w; lit.beginPath(); lit.roundRect(FX0 + 22, FY0 + 22, FX1 - FX0 - 44, FY1 - FY0 - 44, 12); lit.stroke(); lit.restore(); }

  /* the boards */
  k.text(type, 'SHEDEUR SANDERS', CX - 15, 616, { font: 'label', size: 150, color: '#141010', align: 'center', fit: 780, track: .02 });
  k.text(type, k.say('{}TH', pick), CX - 15, 836, { font: 'number', size: 230, color: '#c8141a', align: 'center', fit: 760 });
  k.text(type, pick.label.upper(), CX - 15, 884, { font: 'label', size: 38, color: '#3a2a22', align: 'center', track: .08 });
  /* the neon over the marquee */
  k.text(neon, 'THE NEXT PURDY?', CX - 15, 316, { font: 'neon', size: 84, color: k.alpha('#ffb48a', buzz), align: 'center', fit: 840, track: .07 });
  front.drawImage(s.lamp, -40, 0, s.lamp.w, s.lamp.h);

  /* snow: small and far, big and soft close to the lens */
  for (let i = 0; i < 160; i++) { const r = k.rng(40 + i), z = r(), x = ((r() * 1200 + Math.sin(t * .8 + i) * 20 + t * 14) % 1200) - 60, y = (r() * 2000 + t * (60 + 140 * z)) % 2000 - 40, rr = .8 + z * z * 5.5; if (y > HY + 40 && z < .6) continue; front.fillStyle = k.alpha('#fff6f0', .35 + .5 * (1 - z * .6)); if (z > .85) front.filter = k.blur(3); front.beginPath(); front.arc(x, y, rr, 0, 7); front.fill(); front.filter = 'none'; }
  const view = k.pass(STREET, { back, lit, type, neon, hy: HY }, { to: 'street' });
  k.finish([view, front], { print: .25, paper: .2, grain: .035, vignette: .42, glow: .55, from: .6 });
}
