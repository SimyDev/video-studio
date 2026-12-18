/* Climbing Megatron. A colossal robot in Lions blue and silver stands knee-deep in a misty river at dawn, where it has stood
   since 2012: from the water to the top of its head is Calvin Johnson's record. JSN is a small climber in Seahawks navy and
   green on its shoulder, as high up it as the yards he has, his rope down to his boat. Everything is a height on that robot:
   what he still needs is rope above him, a game is a pitch of rope, and the record line runs from its crown.
   One world and one camera that never cuts: up to the crown, down to the climber, out to the still's view, into the chest, down
   to the shins in the water, up the rope again, and out to the whole river at the end. The robot itself never moves. */
const W = 1080, H = 1920, WY = 1300, CY = 470, RX = 664;   // the water line, the top of the robot's head, and its middle
const S = (WY - CY) / 900;                                 // the robot is drawn 900 high, and scaled to the world
const SUN = [150, 1110];
const FOG = '#c3cbcb', LIT = '#ffd7a0', DARK = '#0d1922', BLUE = '#2a5674', STEEL = '#76838d', JOINT = '#46525b';
const NAVY = '#11263a', GREEN = '#2d7712', LIME = '#69be28', RUST = '#8e2a10', GOLD = '#7a5a14', ROPE = 'rgba(246,232,204,.95)';
const GX = 280, GY = 380, GW = 740, GH = 1060;             // the part of the world that the robot's canvas covers
const DX = -320, DY = 600, NX = -260, NY = 380;           // and the far shore's and the near bank's

/* The robot, painted once: the still's robot, at more detail for the close-ups. Units: 0 is the top of its head, 900 the water. */
function giant(k) {
  return k.canvas(GW, GH, (g) => {
    const r = k.rng(11);
    g.translate(-GX, -GY);
    g.save(); g.translate(RX, CY); g.scale(S, S);
    const across = (x0, x1, base, lit = .34) => k.ramp(g, x0, 0, x1, 0, [[0, k.blend(base, LIT, lit)], [.06, k.blend(base, LIT, lit * .5)], [.2, k.blend(base, '#ffffff', .06)], [.5, base], [.8, k.blend(base, DARK, .5)], [1, k.blend(base, DARK, .78)]]);
    const shape = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    const rim = (x0, x1, w = 7, a = .95) => { g.strokeStyle = k.ramp(g, x0, 0, x0 + (x1 - x0) * .32, 0, [[0, k.alpha(LIT, a)], [.5, k.alpha(LIT, a * .35)], [1, k.alpha(LIT, 0)]]); g.lineWidth = w; g.stroke(); };
    const seam = (x0, y0, x1, y1) => {
      g.strokeStyle = k.alpha(DARK, .75); g.lineWidth = 2.6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      g.strokeStyle = k.alpha(LIT, .16); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0 + 1.6, y0 + 2); g.lineTo(x1 + 1.6, y1 + 2); g.stroke();
    };
    const rust = (x, y) => { const L = 24 + r() * 90; g.strokeStyle = k.ramp(g, 0, y, 0, y + L, [[0, 'rgba(140,70,30,.6)'], [1, 'rgba(140,70,30,0)']]); g.lineWidth = 1.6 + r() * 3.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 4, y + L); g.stroke(); };
    const rivet = (x, y) => { g.fillStyle = k.alpha(DARK, .7); g.beginPath(); g.arc(x + 1.2, y + 1.2, 4, 0, 7); g.fill(); g.fillStyle = k.blend(STEEL, LIT, .3); g.beginPath(); g.arc(x - .4, y - .4, 2.6, 0, 7); g.fill(); if (r() < .4) rust(x, y + 5); };
    const rivets = (x0, y0, x1, y1, n) => { for (let i = 0; i <= n; i++) rivet(k.mix(x0, x1, i / n), k.mix(y0, y1, i / n)); };
    const shade = (x, y, rx, ry, a = .45) => { g.fillStyle = k.ball(g, x, y, Math.max(rx, ry), [[0, k.alpha(DARK, a)], [1, k.alpha(DARK, 0)]], x, y); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    const moss = (x0, x1, y0, y1, n) => { for (let i = 0; i < n; i++) { const x = k.mix(x0, x1, r()), y = k.mix(y0, y1, r() * r()); g.fillStyle = ['rgba(92,108,64,.55)', 'rgba(130,140,90,.45)', 'rgba(60,72,44,.6)'][Math.floor(r() * 3)]; g.fillRect(x, y, 1 + r() * 2.4, 1 + r() * 2); } };

    for (const sd of [-1, 1]) {
      const X = (x) => sd * x, span = (a, b) => [Math.min(X(a), X(b)), Math.max(X(a), X(b))];
      let [a, b] = span(24, 176); shape([[X(30), 796], [X(156), 796], [X(176), 990], [X(18), 990]]); g.fillStyle = across(a, b, BLUE); g.fill(); rim(a, b);
      seam(X(26), 862, X(166), 862); seam(X(92), 806, X(96), 990); rivets(X(42), 812, X(146), 812, 6);
      g.fillStyle = k.ramp(g, 0, 850, 0, 905, [[0, 'rgba(40,52,30,0)'], [.6, 'rgba(40,52,30,.55)'], [1, 'rgba(28,36,22,.85)']]); shape([[X(28), 850], [X(166), 850], [X(176), 990], [X(18), 990]]); g.fill();
      [a, b] = span(40, 146); g.beginPath(); g.roundRect(a, 600, b - a, 170, 14); g.fillStyle = across(a, b, BLUE); g.fill(); rim(a, b, 5);
      seam(a + 4, 690, b - 4, 690); rivets(X(54), 616, X(132), 616, 4);
      [a, b] = span(36, 154); shape([[X(44), 756], [X(144), 756], [X(156), 800], [X(98), 836], [X(36), 800]]); g.fillStyle = across(a, b, STEEL); g.fill(); rim(a, b, 4);
      shade(X(92), 590, 90, 26, .5);
    }
    shape([[-170, 528], [170, 528], [156, 612], [64, 646], [-64, 646], [-156, 612]]); g.fillStyle = across(-170, 170, BLUE); g.fill(); rim(-170, 170);
    shape([[-46, 540], [46, 540], [36, 668], [-36, 668]]); g.fillStyle = across(-46, 46, STEEL); g.fill(); seam(-34, 602, 34, 602);
    rivets(-152, 546, -62, 546, 4); rivets(62, 546, 152, 546, 4);
    for (let i = 0; i < 3; i++) { g.beginPath(); g.roundRect(-128 + i * 6, 456 + i * 26, 256 - i * 12, 24, 6); g.fillStyle = across(-128, 128, JOINT, .22); g.fill(); }
    shade(0, 530, 170, 22, .55);
    shape([[-190, 150], [190, 150], [212, 240], [156, 470], [-156, 470], [-212, 240]]); g.fillStyle = across(-212, 212, BLUE); g.fill(); rim(-212, 212, 8);
    seam(0, 162, 0, 462); seam(-180, 362, 180, 362); seam(-206, 240, 206, 240);
    rivets(-178, 170, 178, 170, 14); rivets(-174, 376, 174, 376, 12);
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(sd > 0 ? 62 : -150, 396 + i * 16, 88, 7, 3); g.fillStyle = k.alpha(DARK, .8); g.fill(); g.fillStyle = k.alpha(LIT, .14); g.fillRect(sd > 0 ? 64 : -148, 404 + i * 16, 84, 1.6); }
    shade(0, 466, 150, 20, .5);
    g.beginPath(); g.arc(0, 268, 54, 0, 7); g.fillStyle = k.ball(g, 0, 268, 54, [[0, k.blend(STEEL, LIT, .4)], [.6, STEEL], [1, JOINT]], -28, 240); g.fill();
    g.beginPath(); g.arc(0, 268, 39, 0, 7); g.fillStyle = k.ramp(g, 0, 229, 0, 307, [[0, '#0a141b'], [1, '#22323d']]); g.fill();
    for (let i = 0; i < 30; i++) { const a = r() * 7, d = r() * 32, L = 6 + r() * 14; g.strokeStyle = k.alpha('#9fb0bb', .2 + r() * .3); g.lineWidth = 1; g.beginPath(); g.moveTo(Math.cos(a) * d, 268 + Math.sin(a) * d); g.lineTo(Math.cos(a) * d + L * Math.cos(a + 1.3), 268 + Math.sin(a) * d + L * Math.sin(a + 1.3)); g.stroke(); }
    for (let i = 0; i < 5; i++) rust(-30 + i * 15, 304);

    for (const sd of [-1, 1]) {
      const X = (x) => sd * x, span = (a, b) => [Math.min(X(a), X(b)), Math.max(X(a), X(b))];
      let [a, b] = span(196, 266); g.beginPath(); g.roundRect(a, 262, b - a, 196, 12); g.fillStyle = across(a, b, JOINT, .22); g.fill(); rim(a, b, 4);
      for (let y = 286; y < 452; y += 20) seam(a + 4, y, b - 4, y);
      [a, b] = span(184, 290); shape([[X(190), 440], [X(284), 440], [X(292), 478], [X(238), 510], [X(184), 478]]); g.fillStyle = across(a, b, STEEL); g.fill(); rim(a, b, 4);
      [a, b] = span(164, 304); shape([[X(180), 500], [X(292), 500], [X(304), 676], [X(164), 676]]); g.fillStyle = across(a, b, BLUE); g.fill(); rim(a, b);
      seam(X(236), 512, X(236), 668); rivets(X(192), 516, X(282), 516, 5); seam(X(170), 628, X(300), 628);
      [a, b] = span(194, 276); g.beginPath(); g.roundRect(a, 672, b - a, 24, 6); g.fillStyle = across(a, b, JOINT, .2); g.fill();
      [a, b] = span(170, 302); shape([[X(176), 694], [X(298), 694], [X(304), 764], [X(172), 764]]); g.fillStyle = across(a, b, STEEL); g.fill(); rim(a, b, 4);
      for (let f = 0; f < 4; f++) {
        const c = X(288 - f * 30), curl = -sd * (3 + f * 2);
        [[760, 800, 25], [798, 834, 22], [832, 862, 19]].forEach(([y0, y1, w], j) => { g.beginPath(); g.roundRect(c - w / 2 + curl * j, y0, w, y1 - y0, [4, 4, 9, 9]); g.fillStyle = across(c - 14, c + 14, j ? JOINT : STEEL, .3); g.fill(); g.fillStyle = k.alpha(DARK, .6); g.fillRect(c - w / 2 + curl * j + 2, y1 - 3, w - 4, 3); });
      }
      g.save(); g.translate(X(180), 710); g.rotate(sd * .38); g.beginPath(); g.roundRect(-13, 0, 26, 74, 11); g.fillStyle = across(-13, 13, STEEL, .3); g.fill(); g.restore();
      shade(X(230), 300, 60, 40, .55);
      const cx = X(206);
      g.beginPath(); g.ellipse(cx, 222, 116, 116, 0, Math.PI, 0); g.lineTo(cx + 110, 286); g.quadraticCurveTo(cx, 314, cx - 110, 286); g.closePath();
      g.fillStyle = k.ball(g, cx - 10, 200, 170, [[0, k.blend(BLUE, LIT, .35)], [.3, k.blend(BLUE, LIT, .06)], [.68, k.blend(BLUE, DARK, .35)], [1, k.blend(BLUE, DARK, .72)]], cx - 80, 130); g.fill();
      g.beginPath(); g.ellipse(cx, 222, 116, 116, 0, Math.PI, 0); rim(cx - 116, cx + 116, 9, 1);
      g.beginPath(); g.moveTo(cx - 114, 262); g.quadraticCurveTo(cx, 304, cx + 114, 262); g.strokeStyle = across(cx - 116, cx + 116, STEEL); g.lineWidth = 16; g.stroke();
      for (let i = 0; i <= 8; i++) { const u = i / 8, x = (1 - u) ** 2 * (cx - 108) + 2 * u * (1 - u) * cx + u * u * (cx + 108), y = (1 - u) ** 2 * 262 + 2 * u * (1 - u) * 300 + u * u * 262; rivet(x, y - 1); }
      seam(cx - 104, 190, cx + 104, 190); seam(cx - 70, 140, cx + 70, 140);
      moss(cx - 90, cx + 60, 112, 150, 260);
    }
    shape([[-132, 140], [132, 140], [156, 196], [-156, 196]]); g.fillStyle = across(-156, 156, BLUE); g.fill(); rim(-156, 156, 5);
    rivets(-126, 178, 126, 178, 10);
    shape([[-52, 0], [52, 0], [70, 22], [74, 72], [60, 118], [32, 140], [-32, 140], [-60, 118], [-74, 72], [-70, 22]]);
    g.fillStyle = k.ball(g, -10, 54, 120, [[0, k.blend(STEEL, LIT, .4)], [.4, k.blend(STEEL, '#aab6bd', .2)], [.8, k.blend(STEEL, DARK, .45)], [1, DARK]], -40, 10); g.fill();
    shape([[-52, 0], [52, 0], [70, 22], [74, 72], [60, 118], [32, 140], [-32, 140], [-60, 118], [-74, 72], [-70, 22]]); rim(-74, 74, 6, 1);
    shape([[-70, 44], [70, 44], [72, 58], [-72, 58]]); g.fillStyle = k.alpha(DARK, .45); g.fill(); seam(-70, 22, 70, 22);
    shape([[-54, 64], [0, 78], [54, 64], [54, 78], [0, 94], [-54, 78]]); g.fillStyle = '#1a0806'; g.fill();
    for (let x = -24; x <= 24; x += 8) { g.fillStyle = k.alpha(DARK, .85); g.fillRect(x - 2, 106, 4, 24); }
    for (const sd of [-1, 1]) { shape([[sd * 44, 100], [sd * 64, 92], [sd * 58, 118], [sd * 40, 124]]); g.fillStyle = k.alpha(DARK, .5); g.fill(); }
    moss(-46, 30, 2, 12, 70);
    g.restore();

    /* patina: blotches of rust, grime, bare metal and algae, and scratches where the light catches */
    g.save(); g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 260; i++) {
      const x = RX - 330 + r() * 660, y = CY + r() * (WY - CY), rr = 10 + r() * 50, c = ['110,56,24', '8,18,26', '196,206,212', '74,88,52', '8,18,26'][Math.floor(r() * 5)];
      g.fillStyle = k.ball(g, x, y, rr, [[0, `rgba(${c},.22)`], [1, `rgba(${c},0)`]], x, y); g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    for (let i = 0; i < 160; i++) { const x = RX - 300 + r() * 380, y = CY + r() * 700, L = 4 + r() * 12, a = r() * 3; g.strokeStyle = `rgba(255,236,206,${.15 + r() * .25})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
    g.restore();

    /* the weather of fourteen years: dots of shade away from the sun, and the fog thick around the legs */
    k.stipple(g, r, 64000, (x) => [.12 + .5 * k.sat((x + GX - RX + 40) / 340), DARK, .3]);
    k.stipple(g, r, 15000, (x) => [.22 * k.sat((RX - x - GX) / 280), '#f3dcb6', .25]);
    k.mist(g, CY + 430 - GY, WY - GY, FOG, .6);
    g.save(); g.resetTransform(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = k.alpha('#a9b8c0', .2); g.fillRect(0, 0, W, H); g.restore();
  }, 2.6);
}

/* JSN: a climber in a green jacket, navy trousers and pack, a grey helmet. One hand on the shoulder's rim, one reaching up with
   his lamp. Drawn at six times the detail, because the camera comes close. The sun is on his left. */
const climberArt = (k) => k.canvas(70, 80, (g) => {
  g.translate(34, 56);
  const limb = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  const lit = (pts, w) => { g.strokeStyle = 'rgba(255,226,180,.75)'; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  limb([[-2, -7], [-9, 4], [-4, 15]], 5.4, '#0b1a2c'); limb([[2, -7], [10, 1], [16, -2]], 5.4, '#10223a');
  lit([[-3.6, -6], [-10.6, 4]], 1);
  g.fillStyle = '#3c4650'; g.beginPath(); g.ellipse(-3, 17, 4.2, 2.4, .3, 0, 7); g.fill(); g.beginPath(); g.ellipse(17.5, -2, 2.4, 4, .2, 0, 7); g.fill();
  g.strokeStyle = '#26323b'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-7, -8); g.lineTo(7, -9); g.stroke();                    // the harness
  g.fillStyle = k.ramp(g, -15, 0, -3, 0, [[0, '#24364c'], [1, '#0b1a2c']]); g.beginPath(); g.roundRect(-14.5, -31, 10.5, 19, 3); g.fill();
  g.fillStyle = '#1a2a3e'; g.fillRect(-13.5, -34, 8, 3.5);
  g.fillStyle = k.ramp(g, -8, 0, 8, 0, [[0, '#c4f78c'], [.3, '#69be28'], [1, '#2a5e10']]); g.beginPath(); g.moveTo(-7, -30); g.quadraticCurveTo(0, -33, 5.5, -31); g.lineTo(7, -7); g.quadraticCurveTo(0, -4, -6.5, -5); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(15,40,8,.55)'; g.lineWidth = .8; g.beginPath(); g.moveTo(-.5, -31); g.lineTo(.5, -6); g.stroke();       // the zip
  limb([[-3, -22], [6, -14], [9, -6]], 4.6, '#4c9620');
  limb([[3, -27], [11, -40], [17, -47]], 4.6, '#5aa822'); lit([[2, -28], [10, -41]], 1);
  g.fillStyle = '#0b1a2c'; g.beginPath(); g.arc(17.5, -48, 2.8, 0, 7); g.fill(); g.beginPath(); g.arc(9.5, -6, 2.6, 0, 7); g.fill();
  g.fillStyle = '#2a3440'; g.beginPath(); g.ellipse(1.5, -34, 3, 2, 0, 0, 7); g.fill();                                       // the neck
  g.fillStyle = k.ball(g, 1, -39, 6.6, [[0, '#ffffff'], [.55, '#c9d2d8'], [1, '#5b6873']]); g.beginPath(); g.arc(1, -39, 6.4, Math.PI * .95, Math.PI * 2.05); g.lineTo(7.4, -37); g.lineTo(-5.4, -37); g.fill();
  g.fillStyle = '#1b2530'; g.fillRect(-5.6, -37.5, 13.2, 1.6);
  g.fillStyle = '#e9ffd4'; g.beginPath(); g.arc(6.8, -40.5, 1.7, 0, 7); g.fill();                                            // the headlamp
  g.strokeStyle = 'rgba(255,232,190,.85)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-7, -30); g.lineTo(-6.3, -5); g.stroke();
}, 6);

/* The far shore deep in the fog: a long suspension bridge, low hills and the stacks of old plants. Wider than the frame, for
   when the camera pulls back. */
const distant = (k) => k.canvas(1720, 1100, (g) => {
  const r = k.rng(4);
  g.translate(-DX, -DY);
  k.land(g, (x) => WY - 30 - Math.abs(k.hill(x, 2, 24)), DX - 10, DX + 1730, WY + 600, '#9eabb1');
  g.fillStyle = '#8f9da4';
  for (let x = 540; x < 1400; x += 30 + r() * 50) { const h = 30 + r() * 90; g.fillRect(x, WY - h, 26 + r() * 40, h); if (r() < .45) g.fillRect(x + 8, WY - h - 70 - r() * 60, 9, 140); }
  for (let x = -300; x < -40; x += 40 + r() * 60) { const h = 20 + r() * 50; g.fillRect(x, WY - h - 10, 30 + r() * 40, h + 10); }
  const deck = WY - 58, towers = [40, 330], top = deck - 230;
  g.strokeStyle = '#80909a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-320, deck); g.lineTo(600, deck); g.stroke();
  for (const x of towers) { g.fillStyle = '#788893'; g.fillRect(x - 8, top, 6, deck - top + 50); g.fillRect(x + 6, top, 6, deck - top + 50); for (const y of [top + 20, top + 90, top + 160]) g.fillRect(x - 8, y, 20, 5); }
  const cable = (x0, y0, x1, y1, sag) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40; g.lineTo(k.mix(x0, x1, u), k.mix(y0, y1, u) + sag * 4 * u * (1 - u)); } g.stroke(); return (u) => [k.mix(x0, x1, u), k.mix(y0, y1, u) + sag * 4 * u * (1 - u)]; };
  g.lineWidth = 2.4; const main = cable(towers[0], top + 4, towers[1], top + 4, 190); cable(towers[1], top + 4, 640, deck - 6, -14); cable(towers[0], top + 4, -320, deck - 30, -20);
  g.lineWidth = 1.1; for (let i = 1; i < 26; i++) { const [x, y] = main(i / 26); g.beginPath(); g.moveTo(x, y); g.lineTo(x, deck); g.stroke(); }
  k.mist(g, WY - 300 - DY, WY - DY, FOG, .7);
});

/* What is near: two firs at the right edge, a dark bank with reeds and a boulder at the bottom left. */
const near = (k) => k.canvas(1700, 2000, (g) => {
  const r = k.rng(9);
  g.translate(-NX, -NY);
  const fir = (x, top, base, wide, color) => {
    g.fillStyle = color; g.fillRect(x - 5, top + 30, 10, base - top);
    for (let y = top; y < base; y += 6 + r() * 7) {
      const q = (y - top) / (base - top);
      for (const sd of [-1, 1]) {
        const L = wide * (.06 + .94 * Math.pow(q, .7)) * (.5 + .65 * r()), droop = (8 + 40 * q) * (.5 + .7 * r());
        for (let u = 0; u <= 1.001; u += .1) {
          const bx = x + sd * L * u, by = y + droop * u * u, rad = (3 + 9 * (1 - u)) * (.55 + .6 * q) * (.7 + .5 * r());
          g.beginPath(); g.ellipse(bx, by + rad * .35, rad * 1.5, rad * .7, sd * .35, 0, 7); g.fill();
        }
      }
    }
  };
  fir(1046, 560, 2380, 150, '#0c171c'); fir(944, 880, 2380, 112, '#0f1b21');
  k.land(g, (x) => 1770 - 70 * Math.exp(-((x / 200) ** 2)) + k.hill(x * 4, 3, 8) + Math.max(0, x - 230) ** 2 * .012, NX - 10, 470, 2380, '#0b1216');
  g.fillStyle = k.ball(g, 110, 1790, 150, [[0, '#3b464b'], [.35, '#1b2428'], [1, '#090e11']], 40, 1720); g.beginPath(); g.moveTo(-10, 1880); g.lineTo(20, 1760); g.lineTo(90, 1712); g.lineTo(190, 1730); g.lineTo(250, 1800); g.lineTo(240, 1900); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,214,160,.28)'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 1760); g.lineTo(90, 1712); g.lineTo(150, 1720); g.stroke();
  for (let i = 0; i < 110; i++) {
    const x = -250 + r() * 630, base = 1790 + r() * 60, h = 60 + r() * 190, bend = (r() - .35) * 50;
    g.strokeStyle = r() < .3 ? '#1a2320' : '#0e1517'; g.lineWidth = 1.5 + r() * 2; g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x + bend * .2, base - h * .6, x + bend, base - h); g.stroke();
    if (r() < .18) { g.fillStyle = '#2a2018'; g.beginPath(); g.ellipse(x + bend * .8, base - h * .85, 3.4, 13, bend * .01, 0, 7); g.fill(); }
  }
});

export function setup(k) {
  const st = (id) => k.stat(id);
  const n = {
    yards: st('jsn_yards'), record: st('record_yards'), games: st('jsn_games'), left: st('jsn_games_left'), season: st('jsn_season_games'), td: st('jsn_td'),
    ypg: st('jsn_yds_per_game'), nyg: st('jsn_yds_vs_nyg'), tdnyg: st('jsn_td_vs_nyg'), dal: st('jsn_yds_vs_dal'), proj: st('jsn_projected_yards'),
    need2000: st('jsn_needed_per_game_2000'), toRecord: st('jsn_yards_to_record'), need: st('jsn_needed_per_game_record'), years: st('years_since_record'),
    jgames: st('johnson_games'), jypg: st('johnson_yds_per_game'), kupp: st('kupp_yards'), kgames: st('kupp_games'), short: st('kupp_short_by'),
  };
  const Y = (yd) => WY - (WY - CY) * yd / n.record.value;                                   // a height in yards, on the robot
  const y = Y(n.yards.value), dy = (y - CY) / S - 222;                                      // how high JSN is
  const x = RX + S * (-206 - 116 * Math.sqrt(Math.max(0, 1 - (dy / 116) ** 2)));            // the outer edge of the shoulder there
  const goal = n.yards.value + n.left.value * n.need2000.value;                              // the 2,000 he needs 113 a game for
  return { n, Y, goal, climber: { x: x - 12, y }, giant: giant(k), man: climberArt(k), distant: distant(k), near: near(k) };
}

/* Where the camera looks, and how close: one view per beat, each reached with the same camera move, then a slow drift. */
function camera(k, t) {
  const c = k.cue, st = (n) => k.start(n);
  const keys = [
    [0, 0, [620, 560, 1.5], [0, 3, .012]],                       // hook: the empty air over the crown
    [st('never') - .3, 1.3, [640, 505, 2.2], [0, 0, .02]],         // in to the crown, where nobody has been
    [c.jackson - .35, 1.5, [430, 640, 2.4], [0, -1.5, .01]],       // down to the climber
    [c.potential - .15, 1.9, [540, 960, 1], [0, 0, .006]],         // out to the whole robot: the still
    [st('record') - .15, 1.5, [664, 700, 2.1], [0, -2, .012]],     // into its chest
    [st('years') - .2, 1.7, [470, 1150, 1.7], [0, -12, .004]],     // down to the shins in the water, then rising slowly
    [c.which - .45, 1.7, [540, 640, 1.7], [0, 0, .012]],           // the climber's lamp and the red visor
    [c.look - .35, 1.3, [280, 1225, 2.3], [0, 0, 0]],              // down to his boat
    [c.averaging, 4.6, [300, 760, 2.4], [0, 0, 0]],                // and up the rope he climbed
    [st('giants') - .1, 1.3, [330, 690, 2.7], [0, 0, .01]],        // his last pitch
    [c.keeps - .2, 2.1, [420, 520, 2.1], [0, -2, 0]],              // up past him, at his pace
    [st('need') - .1, 1.3, [307, 560, 2.2], [0, 0, .01]],          // what is left to the crown
    [c.catch - .35, 1.8, [620, 880, .9], [0, 0, .004]],            // out: two gauges
    [st('kupp') - .3, 1.6, [540, 611, 2.2], [0, 0, .01]],        // the crown, and the anchor 17 yards below it
    [st('dallas') - .1, 1.5, [400, 560, 1.9], [0, 0, 0]],          // the crown looks close from the climber
    [c.dallas - .7, 1.2, [330, 750, 2.7], [0, 0, .01]],            // the short pitch below him
    [c.onemore - .1, 1.2, [400, 600, 2.3], [0, 0, 0]],
    [c.dream - .4, 1.2, [400, 520, 1.7], [0, -3, 0]],              // and the 2,000 line in the fog
    [st('philly') - .2, 1.1, [372, 590, 2.6], [0, -3, .01]],       // the next anchor
    [st('closer') - .1, 2.4, [664, 760, .85], [0, 0, .003]],       // the whole river
  ];
  let x = 0, y = 0, z = 1;
  for (const [at, len, v, d] of keys) {
    const q = len ? k.move(t, at, len) : 1, u = Math.max(0, t - at), tx = v[0] + d[0] * u, ty = v[1] + d[1] * u, tz = v[2] * (1 + d[2] * u);
    if (q <= 0) continue;
    x = k.mix(x, tx, q); y = k.mix(y, ty, q); z = Math.exp(k.mix(Math.log(z), Math.log(tz), q));
  }
  return { x, y, z };
}

const SCENE = `
vec2 C=vec2(540.,960.);
vec2 wp(vec2 p){ return (p-C)/cam.z+cam.xy; }
vec2 sp(vec2 p){ float z=1.+(cam.z-1.)*.12; return (p-C)/z+C+(cam.xy-C)*.12; }
vec3 sky(vec2 p){
  p=sp(p);
  float q=clamp(p.y/wy,0.,1.);
  vec3 c=mix(vec3(.46,.54,.60),vec3(.76,.79,.79),smoothstep(0.,.75,q));
  c=mix(c,vec3(.80,.79,.75),smoothstep(.66,1.,q));
  vec2 d=p-sun; float r=length(d*vec2(1.,1.35));
  c+=vec3(1.,.74,.46)*(exp(-r/260.)*.2+exp(-r/50.)*.28);
  float a=atan(d.y,d.x), ray=fb(vec2(a*7.+1.3,t*.04));
  c+=vec3(1.,.86,.64)*smoothstep(.52,.8,ray)*exp(-r/800.)*.13*smoothstep(-200.,250.,-d.y);
  float f=fb(vec2(p.x*.0016+t*.012,p.y*.0055));
  c=mix(c,vec3(.86,.87,.85),smoothstep(.45,.78,f)*.34*smoothstep(.25,.95,q));
  return c; }
vec3 world(vec2 p){
  vec2 w=wp(p);
  vec3 c=sky(p); c=over(c,at(far,p));
  float wisp=fb(vec2(w.x*.0024-t*.02,w.y*.012+3.));
  c=mix(c,vec3(.84,.86,.85),smoothstep(.56,.86,wisp)*.3*smoothstep(150.,420.,w.y)*smoothstep(760.,480.,w.y));
  c=over(c,at(giant,p)); c+=at(lamp,p).rgb;
  float band=exp(-pow((w.y-1010.)/70.,2.)), f1=fb(vec2(w.x*.004+t*.03,w.y*.02));
  c=mix(c,vec3(.80,.83,.83),band*(.18+.5*smoothstep(.4,.8,f1)));
  float low=smoothstep(wy-480.,wy,w.y), f=fb(vec2(w.x*.0032-t*.025,w.y*.011));
  c=mix(c,vec3(.82,.84,.84),low*(.14+.44*smoothstep(.35,.8,f)));
  float g=fb(vec2(w.x*.003-t*.05,w.y*.007+t*.02));
  return mix(c,vec3(.80,.83,.83),thick*(.3+.55*smoothstep(.3,.8,g))); }
vec4 pixel(vec2 p){
  float sy=(wy-cam.y)*cam.z+960.;
  vec3 c;
  if(p.y<sy) c=world(p);
  else {
    vec2 w0=wp(p); float d=(p.y-sy)/cam.z;
    float r=(n(vec2(w0.x*.018,d*.11+t*.7))-.5)*(3.+d*.045)+(n(vec2(w0.x*.065,d*.38-t*1.2))-.5)*(1.2+d*.018);
    vec2 q=vec2(p.x+r*cam.z,sy-(d*1.05+abs(r)*.9)*cam.z);
    c=world(vec2(q.x,max(q.y,0.)))*mix(vec3(.84,.88,.89),vec3(.42,.50,.55),smoothstep(0.,620.,d));
    c+=vec3(.12,.10,.07)*smoothstep(.8,.96,n(vec2(w0.x*.012+2.,d*.22-t*.5)))*exp(-d/260.);
    c=mix(c,vec3(.80,.83,.83),exp(-d/26.)*.5);
  }
  float zf=1.+(cam.z-1.)*1.5; vec2 fp=(p-C)/zf+C+(cam.xy-C)*1.5;
  float m=fb(vec2(fp.x*.0017-t*.045,fp.y*.0042+t*.012));
  c=mix(c,vec3(.86,.88,.87),smoothstep(.56,.86,m)*front);
  return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { cue } = k, { n, Y, climber: c, goal } = s, cam = camera(k, t);
  const far = k.layer('far'), giant = k.layer('giant'), lamp = k.layer('lamp'), near = k.layer('near'), type = k.layer('type');
  const P = (x, y) => [(x - cam.x) * cam.z + 540, (y - cam.y) * cam.z + 960];
  const world = (g) => g.setTransform(cam.z, 0, 0, cam.z, 540 - cam.x * cam.z, 960 - cam.y * cam.z);
  const plane = (g, f) => { const z = 1 + (cam.z - 1) * f, x = 540 + (cam.x - 540) * f, y = 960 + (cam.y - 960) * f; g.setTransform(z, 0, 0, z, 540 - x * z, 960 - y * z); return z; };
  const st = (name) => k.start(name), end = (name) => k.end(name);

  /* the motion language: in with k.out over .6 s and 24 px of rise, out with k.leave over .4 s. Nothing overshoots */
  const op = (a, b) => k.out(t, a, .6) * (1 - k.leave(t, b, .4));
  const on = (a, b) => t >= a - .02 && t < b + .42;
  const lift = (a, b) => 24 * (1 - k.out(t, a, .6)) - 16 * k.leave(t, b, .4);
  const say = (words, x, y, a, b, o = {}) => (on(a, b) ? k.text(type, words, x, y + lift(a, b), { font: 'label', size: 34, color: NAVY, track: .06, ...o, opacity: op(a, b) * (o.opacity ?? 1) }) : 0);
  const wide = (words, size, font = 'number', track = 0) => k.measure(words, { font, size, track }).width;
  /* a number that counts up from its word, with its unit after it */
  const big = (stat, x, y, a, b, { size = 170, color = GREEN, unit = '', count = 1, from = 0, align = 'left' } = {}) => {
    if (!on(a, b)) return;
    const q = k.out(t, a, count), words = from ? stat.at(k.mix(from, stat.value, q)) : stat.show(q), w = wide(stat.show(), size), x0 = align === 'center' ? x - (w + (unit ? 14 + wide(unit, size * .24, 'label', .06) : 0)) / 2 : align === 'right' ? x - w - (unit ? 14 + wide(unit, size * .24, 'label', .06) : 0) : x;
    say(words, x0, y, a, b, { font: 'number', size, color, track: 0 });
    if (unit) say(unit, x0 + w + 14, y, a + .1, b, { size: size * .24, color });
  };
  /* lines on the type layer: dashed, solid, ticks */
  const line = (x0, y0, x1, y1, color, w = 3, dash = []) => { type.save(); type.lineCap = 'round'; type.setLineDash(dash); type.strokeStyle = color; type.lineWidth = w; type.beginPath(); type.moveTo(x0, y0); type.lineTo(x1, y1); type.stroke(); type.restore(); };
  const dot = (x, y, r, color) => { type.fillStyle = color; type.beginPath(); type.arc(x, y, r, 0, 7); type.fill(); };

  /* ---------- the sky: the name over the river, and the question over it ---------- */
  const named = Math.max(1 - k.leave(t, cue.jackson - .2, .5), k.out(t, cue.potential + .4, .8) * (1 - k.leave(t, st('record') - .1, .4)), k.out(t, st('closer') + .5, .9));
  const asked = Math.max(1 - k.leave(t, st('never') - .3, .4), k.out(t, cue.potential + .4, .8) * (1 - k.leave(t, st('record') - .1, .4)));
  if (named > 0) {
    far.save(); const zf = plane(far, .12);
    if (asked > 0) k.text(far, 'AUTOBOT OR DECEPTICON?', 510, 192, { font: 'label', size: 40, align: 'center', color: NAVY, track: .14, opacity: asked });
    k.text(far, 'JSN', 510, 438, { font: 'number', size: k.fill('JSN', 690), align: 'center', color: k.ramp(far, 0, -236, 0, 0, [[0, '#0b1d2b'], [1, '#1c3a50']]), opacity: named });
    far.restore(); void zf;
  }
  far.save(); plane(far, .6); far.drawImage(s.distant, DX, DY, s.distant.w, s.distant.h); far.restore();
  far.save(); world(far);
  for (let i = 0; i < 5; i++) {                                     // gulls round the head, for scale
    const gx = 560 + 260 * Math.cos(i * 1.7 + t * .12) + 40 * i, gy = 560 + 120 * Math.sin(i * 2.3) + 8 * Math.sin(t * 1.1 + i), w = 7 - i * .6, f = 3 * Math.sin(t * 5 + i * 2);
    far.strokeStyle = 'rgba(32,46,56,.62)'; far.lineWidth = 1.5; far.beginPath(); far.moveTo(gx - w, gy - 2); far.quadraticCurveTo(gx - w / 2, gy - 5 + f, gx, gy); far.quadraticCurveTo(gx + w / 2, gy - 5 + f, gx + w, gy - 2); far.stroke();
  }
  far.restore();

  /* ---------- the robot, and what is on it ---------- */
  giant.save(); world(giant);
  giant.drawImage(s.giant, GX, GY, GW, GH);
  giant.globalCompositeOperation = 'source-atop';
  /* fourteen years of river on its shins: a mark for every year, from the water up */
  const ringsA = k.out(t, cue.remember, .8) * (1 - k.leave(t, cue.which - .3, .6));
  if (ringsA > 0) for (let i = 0; i < n.years.value; i++) {
    const a = ringsA * k.out(t, cue.n14 - .45 + i * .05, .35), yy = WY - 10 - i * 8.2;
    giant.strokeStyle = `rgba(${i % 4 ? '20,28,16' : '96,48,18'},${(.42 + .18 * Math.sin(i * 2.3) ** 2) * a})`; giant.lineWidth = 1.5 + .7 * Math.cos(i * 1.3) ** 2; giant.beginPath();
    for (const sd of [-1, 1]) { giant.moveTo(RX + sd * 18 * S, yy + Math.sin(i * 1.7) * 1.5); giant.quadraticCurveTo(RX + sd * 96 * S, yy + 2.5 + Math.sin(i * 3.1), RX + sd * 180 * S, yy - 1 + Math.cos(i) * 1.5); }
    giant.stroke();
  }
  /* the record, stencilled on its chest */
  if (on(cue.n1964 - .1, st('years') - .3)) {
    const q = k.out(t, cue.n1964 - .1, 1.0), a = op(cue.n1964 - .1, st('years') - .3);
    k.text(giant, n.record.show(q), RX, CY + 205 * S, { font: 'number', size: 92, align: 'center', color: `rgba(238,230,212,${.86 * a})` });
  }
  giant.globalCompositeOperation = 'source-over';
  /* the highest anchor anyone else set: Kupp's, 17 yards under the crown, with a ribbon that has faded since 2021 */
  const kx = RX - 58.4 * S + 1, ky = Y(n.kupp.value);
  giant.globalAlpha = k.out(t, st('kupp') - .3, .8);
  giant.fillStyle = '#3d454c'; giant.beginPath(); giant.moveTo(kx, ky - 1.4); giant.lineTo(kx - 7, ky - .6); giant.lineTo(kx - 7, ky + .6); giant.lineTo(kx, ky + 1.4); giant.fill();
  giant.strokeStyle = '#5a636a'; giant.lineWidth = 1.1; giant.beginPath(); giant.arc(kx - 8.5, ky + 2.2, 2.3, 0, 7); giant.stroke();
  giant.fillStyle = 'rgba(168,140,72,.9)'; giant.beginPath(); giant.moveTo(kx - 9, ky + 4); for (let i = 0; i <= 10; i++) giant.lineTo(kx - 10 - i * 1.4 + Math.sin(t * 2.2 + i * .7) * .8, ky + 4 + i * 2.6); for (let i = 10; i >= 0; i--) giant.lineTo(kx - 6.5 - i * 1.4 + Math.sin(t * 2.2 + i * .7) * .8, ky + 4 + i * 2.6); giant.fill();
  giant.globalAlpha = 1;
  /* his rope, down to his boat */
  const R = (u) => { const p0 = [c.x - 6, c.y + 6], p1 = [c.x - 34, (c.y + WY) / 2], p2 = [c.x - 22, WY - 13]; return [(1 - u) ** 2 * p0[0] + 2 * u * (1 - u) * p1[0] + u * u * p2[0], (1 - u) ** 2 * p0[1] + 2 * u * (1 - u) * p1[1] + u * u * p2[1]]; };
  const uAt = (y) => { let a = 0, b = 1; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (R(m)[1] < y) a = m; else b = m; } return (a + b) / 2; };
  const ropeX = (yy) => (yy >= c.y + 6 ? R(uAt(yy))[0] : c.x - 6);
  const span = (g, y0, y1, color, w) => { const a = uAt(Math.max(y0, c.y + 6)), b = uAt(y1); if (b - a < 1e-4) return; g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 30; i++) { const [x, y] = R(k.mix(a, b, i / 30)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
  span(giant, c.y, WY - 13, ROPE, 2.4);
  /* the climb, lit from the water up to him: "look at the stat line" */
  const climb = k.ease(t, cue.averaging - .2, cue.fantasy) * (1 - k.leave(t, st('closer') + 1, .8));
  if (climb > 0) span(giant, Y(n.yards.value * climb), WY - 13, k.alpha(LIME, .9), 3.4);
  /* the Giants game: his last pitch; and the Dallas game, the short one under it */
  const giantsA = k.out(t, cue.n171 - .2, .8) * (1 - k.leave(t, end('giants') + .4, .5)) + .4 * k.out(t, cue.dallas - .5, .6) * (1 - k.leave(t, cue.dream - .3, .4));
  if (giantsA > 0) span(giant, Y(n.yards.value), Y(k.mix(n.yards.value, n.yards.value - n.nyg.value, k.out(t, cue.n171 - .2, .8))), k.alpha('#b9ff7a', giantsA), 5);
  const dalA = op(cue.dallas - .3, cue.dream - .3);
  if (dalA > 0) span(giant, Y(n.yards.value - n.nyg.value), Y(n.yards.value - n.nyg.value - n.dal.value), k.alpha('#ff6a3a', dalA), 5.4);
  /* three touchdowns: three green pennants on that pitch */
  const tdA = 1 - k.leave(t, end('giants') + .3, .4);
  for (let i = 0; i < n.tdnyg.value && t > cue.td - .1 && tdA > 0; i++) {
    const a = k.out(t, cue.td - .1 + i * .12, .5) * tdA, yy = Y(n.yards.value - n.nyg.value * (i + .6) / (n.tdnyg.value + .4)), xx = ropeX(yy), flap = Math.sin(t * 6 + i * 2) * .8;
    giant.fillStyle = k.alpha('#69be28', a); giant.beginPath(); giant.moveTo(xx, yy - 4); giant.lineTo(xx - 13, yy - 1 + flap); giant.lineTo(xx, yy + 3); giant.fill();
    giant.fillStyle = k.alpha('#0b1a2c', a); giant.fillRect(xx - .6, yy - 5, 1.2, 9);
  }
  /* the boat */
  const bx = c.x - 26;
  giant.fillStyle = '#26401f'; giant.beginPath(); giant.moveTo(bx - 42, WY - 13); giant.lineTo(bx + 36, WY - 13); giant.quadraticCurveTo(bx + 30, WY + 2, bx + 12, WY + 4); giant.lineTo(bx - 30, WY + 4); giant.quadraticCurveTo(bx - 44, WY - 2, bx - 42, WY - 13); giant.fill();
  giant.fillStyle = 'rgba(255,224,176,.6)'; giant.fillRect(bx - 42, WY - 14, 78, 2);
  giant.restore();

  /* ---------- the lights: the visor, and his lamp ---------- */
  lamp.save(); world(lamp); lamp.globalCompositeOperation = 'lighter';
  const flare = k.hit(t, cue.megatron, 1.4) + .8 * k.hit(t, cue.deception, 2) + k.hit(t, cue.cdecepticon, 1.6);
  const breath = .8 + .2 * Math.sin(t * 1.6) + flare, vx = RX, vy = CY + 79 * S, V = (pts) => { lamp.beginPath(); pts.forEach(([x, y], i) => (i ? lamp.lineTo(vx + x * S, vy + y * S) : lamp.moveTo(vx + x * S, vy + y * S))); lamp.closePath(); lamp.fill(); };
  lamp.filter = k.blur(10 * cam.z); lamp.fillStyle = `rgba(255,70,30,${Math.min(1, .8 * breath)})`; V([[-54, -15], [0, -1], [54, -15], [54, -1], [0, 15], [-54, -1]]);
  lamp.filter = 'none'; lamp.fillStyle = `rgba(255,170,110,${Math.min(1, breath)})`; V([[-50, -11], [0, 2], [50, -11], [50, -5], [0, 9], [-50, -5]]);
  if (flare > .01) { lamp.fillStyle = k.ball(lamp, vx, vy, 240 * S, [[0, `rgba(255,96,44,${.8 * Math.min(1, flare)})`], [.3, `rgba(255,60,20,${.26 * Math.min(1, flare)})`], [1, 'rgba(255,40,10,0)']], vx, vy); lamp.fillRect(vx - 270 * S, vy - 270 * S, 540 * S, 540 * S); }
  const red = k.out(t, cue.deception, .5) * (1 - k.out(t, st('average') - .2, .6)), pulse = 1 + .5 * k.hit(t, cue.autobot, 2.5) + .6 * k.hit(t, cue.saturday, 2.2) + .6 * k.hit(t, cue.cautobot, 2), lx = c.x + 22, ly = c.y - 46;
  const lc = (a) => `rgba(${Math.round(k.mix(150, 255, red))},${Math.round(k.mix(240, 90, red))},${Math.round(k.mix(100, 50, red))},${a})`;
  const size = pulse * (1 + .5 * red);
  lamp.fillStyle = k.ball(lamp, lx, ly, 34 * size, [[0, lc(.95)], [.3, lc(.35 + .3 * red)], [1, lc(0)]], lx, ly); lamp.fillRect(lx - 40 * size, ly - 40 * size, 80 * size, 80 * size);
  lamp.restore();

  near.save(); plane(near, 1.3); near.drawImage(s.near, NX, NY, s.near.w, s.near.h); near.restore();

  /* ---------- the data lines, then the climber over them ---------- */
  const [, crown] = P(0, CY), headL = P(RX - 56 * S, CY)[0], headR = P(RX + 52 * S, CY)[0], [gx] = P(c.x - 6, 0), [cx, cy] = P(c.x, c.y);
  /* the record line, from the crown out over the fog */
  const recA = Math.max(op(cue.ever - .3, st('jsn') - .2), op(cue.calvin, st('record') - .2), op(cue.which, st('average') - .3), op(st('pace'), end('need')), op(cue.catch, end('catch')), op(st('kupp') + .2, end('kupp')), op(st('dallas'), cue.dallas - .4), op(cue.dream - .3, end('philly')), op(st('closer') + .6, 99));
  if (recA > 0) { type.globalAlpha = recA; line(t >= st('megatron') && t < st('years') ? 372 : 60, crown, headL, crown, NAVY, 3, [12, 9]); line(headL, crown, headR, crown, NAVY, 4); type.globalAlpha = 1; }
  /* the 2,000 line, just over it, which nobody has reached */
  const twoA = Math.max(op(cue.hit - .1, end('never') - .2), op(cue.higher - .6, end('pace') - .1), op(cue.dream - .3, end('dallas') - .1)), [, two] = P(0, Y(goal));
  if (twoA > 0) {
    const draw = k.out(t, cue.hit - .1, .8), dim = k.out(t, cue.trouble - .2, .8) * (t > st('dallas') ? 1 : 0);
    type.globalAlpha = twoA * (1 - .7 * dim); line(60, two, k.mix(60, 1020, t < end('never') ? draw : 1), two, k.blend(GREEN, '#7f8c8c', dim), 3, [4, 8]); type.globalAlpha = 1;
    if (t < end('never')) { type.save(); type.globalCompositeOperation = 'lighter'; type.globalAlpha = .5 * twoA * k.hit(t, cue.hit, 2); line(60, two, 1020, two, LIME, 7); type.restore(); }
  }
  /* what is still above him: rope he hasn't climbed, as a dashed line */
  const ghost = (topYd, a, color = GREEN, w = 3) => { if (a <= 0) return; const [, y1] = P(0, Y(topYd)); type.globalAlpha = a; line(gx, cy - 2, gx, y1, color, w, [7, 7]); type.globalAlpha = 1; };
  const tick = (x, y, a, color, r = 6) => { if (a <= 0) return; type.globalAlpha = a; type.strokeStyle = color; type.lineWidth = 3; type.beginPath(); type.arc(x, y, r, 0, 7); type.stroke(); dot(x, y, r * .45, color); type.globalAlpha = 1; };

  /* hook: 113 a game, to the 2,000 line over the crown */
  say(n.need2000.show(k.out(t, cue.n113 - .1, .9)), 540, 668, cue.n113 - .1, cue.nobody - .55, { font: 'number', size: 180, color: GREEN, align: 'center', track: 0 });
  say(k.say('YDS A GAME · TO HIT 2,000', n.need2000), 540, 724, cue.n113 + .1, cue.nobody - .55, { size: 38, align: 'center', track: .08 });
  /* never: the 2,000 line, empty */
  say(k.tick(goal), 540, two - 26, cue.nobody - .1, st('jsn') - .1, { font: 'number', size: 150, color: GREEN, align: 'center', track: 0 });
  say('RECEIVING YARDS IN A SEASON', 540, two - 196, cue.nobody, st('jsn') - .1, { size: 34, align: 'center', track: .1 });
  say('NEVER DONE', 950, two + 58, cue.ever - .1, st('jsn') - .1, { size: 34, color: RUST, align: 'right', track: .1 });
  say(k.say('RECORD: {}', n.record), 60, crown + 46, cue.ever, st('jsn') - .1, { size: 34, track: .08 });

  /* jsn: who he is, and how high he has climbed */
  say('JAXON SMITH-NJIGBA', 60, 340, cue.jackson, cue.potential - .3, { size: 50, track: .04 });
  say('SEAHAWKS · WIDE RECEIVER', 62, 386, cue.jackson + .15, cue.potential - .3, { size: 30, color: GREEN, track: .12 });
  big(n.yards, 60, 580, cue.n1500, cue.potential - .3, { size: 170, unit: 'YDS' });
  say(k.say('{} GAMES · {} TD', n.games, n.td), 62, 640, cue.n13 - .1, cue.potential - .3, { size: 40 });
  say(k.say('{} GAMES LEFT', n.left), 62, 690, cue.n4 - .1, cue.potential - .3, { size: 40, color: GREEN });

  /* megatron: the still. The record over the fog at the left, JSN's yards beside him */
  if (on(cue.potential + .3, st('record') - .25)) {
    const a = op(cue.potential + .3, st('record') - .25);
    type.globalAlpha = a; line(300, cy + 64, cx - 22, cy + 6, GREEN, 3); dot(cx - 22, cy + 6, 4, GREEN); type.globalAlpha = 1;
  }
  big(n.record, 60, 506, cue.calvin, st('record') - .25, { size: 80, color: NAVY, unit: 'YDS', count: 1 });
  say("MEGATRON'S RECORD", 62, 544, cue.calvin + .15, st('record') - .25, { size: 27, track: .1 });
  big(n.yards, 60, cy + 140, cue.potential + .3, st('record') - .25, { size: 80, unit: 'YDS', count: .001 });
  say('JSN SO FAR', 62, cy + 178, cue.potential + .45, st('record') - .25, { size: 27, color: GREEN, track: .1 });

  /* record: whose it is, over the head */
  say('SINGLE-SEASON RECORD', 540, 372, cue.detroit, st('years') - .3, { size: 34, align: 'center', track: .14 });
  say(k.say('CALVIN JOHNSON · DETROIT · 2012', n.record), 540, 430, cue.back, st('years') - .3, { size: 44, align: 'center', track: .04 });

  /* years: fourteen of them, and a hold while the river rises past */
  big(n.years, 60, 700, cue.n14 - .1, cue.which - .5, { size: 220, color: NAVY, count: .7 });
  say('YEARS', 64, 760, cue.n14, cue.which - .5, { size: 48, track: .12 });
  say(k.say('2012 TO 2026', n.years), 64, 806, cue.n14 + .3, cue.which - .5, { size: 34, color: GREEN, track: .08 });

  /* which: his lamp is green, then red */
  say('AUTOBOT?', 60, 820, cue.autobot - .1, end('which') - .3, { font: 'number', size: 96, color: GREEN, track: 0 });
  say(k.say('JSN · {} YDS', n.yards), 60, 866, cue.autobot, end('which') - .3, { size: 30, color: GREEN, track: .08 });
  say('OR THE NEXT', 960, 470, cue.deception - .3, end('which') - .3, { size: 40, align: 'right', track: .12 });
  say('DECEPTICON?', 960, 566, cue.deception - .1, end('which') - .3, { font: 'number', size: 92, color: RUST, align: 'right', track: 0 });
  say(k.say('MEGATRON · {} YDS', n.record), 60, crown - 16, cue.which, end('which') - .3, { size: 30, track: .08 });

  /* average: the climb, lit from the water up */
  big(n.ypg, 60, 640, cue.n119 - .1, cue.giants - .5, { size: 200, count: .9 });
  say('YDS PER GAME', 64, 700, cue.n119, cue.giants - .5, { size: 44, track: .1 });
  say(k.say('{} GAMES · {} YDS', n.games, n.yards), 64, 748, cue.averaging, cue.giants - .5, { size: 32, color: GREEN, track: .08 });

  /* giants: the last pitch, with a bracket, and its three touchdowns */
  if (on(cue.n171 - .2, end('giants') + .2)) {
    const a = op(cue.n171 - .2, end('giants') + .2), [, y0] = P(0, Y(n.yards.value)), [, y1] = P(0, Y(n.yards.value - n.nyg.value)), x = P(ropeX(Y(n.yards.value - n.nyg.value)), 0)[0] - 44, q = k.out(t, cue.n171 - .2, .8);
    type.globalAlpha = a; line(x, y1, x, k.mix(y1, y0, q), LIME, 4); line(x - 10, y1, x + 10, y1, LIME, 4); if (q > .98) line(x - 10, y0, x + 10, y0, LIME, 4); type.globalAlpha = 1;
  }
  say('LAST WEEK', 60, 846, cue.giants - .3, end('giants') - .4, { size: 34, track: .14 });
  big(n.nyg, 60, 1010, cue.n171 - .1, end('giants') - .4, { size: 180, unit: 'YDS', count: .9 });
  say('VS GIANTS', 64, 1062, cue.giants - .1, end('giants') - .4, { size: 40, track: .1 });
  say(k.say('{} TOUCHDOWNS · DEC 13', n.tdnyg), 64, 1108, cue.td - .1, end('giants') - .4, { size: 34, color: GREEN, track: .08 });

  /* pace: the dashed rope goes on above him, a game at a time, past the crown */
  const per = n.yards.value / n.games.value, paceA = op(cue.keeps - .2, end('pace') - .1), paceQ = k.ease(t, cue.keeps, cue.higher + .2);
  if (paceA > 0) {
    ghost(k.mix(n.yards.value, n.proj.value, paceQ), paceA);
    for (let i = 1; i <= n.left.value; i++) { const yd = n.yards.value + per * i; if (yd <= k.mix(n.yards.value, n.proj.value, paceQ) + .5) tick(gx, P(0, Y(yd))[1], paceA, GREEN, 6); }
    if (paceQ > .9) { const [px, py] = P(c.x, Y(n.proj.value)); type.globalAlpha = .38 * paceA * k.out(t, cue.higher - .2, .6); type.drawImage(s.man, px - 40 * cam.z, py - 54 * cam.z, 84 * cam.z, 96 * cam.z); type.globalAlpha = 1; }
  }
  say('IF HE KEEPS THIS PACE', 950, 600, cue.keeps, end('pace') - .45, { size: 34, align: 'right', track: .1 });
  big(n.proj, 950, 724, cue.keeps, end('pace') - .45, { size: 120, count: cue.higher + .2 - cue.keeps, from: n.yards.value, align: 'right' });
  say('YARDS', 950, 770, cue.higher + .2, end('pace') - .45, { size: 34, color: GREEN, align: 'right', track: .12 });
  say(k.tick(goal), 60, two - 8, cue.higher - .4, end('pace') - .45, { size: 30, color: GREEN, track: .06 });
  say(n.record.show(), 60, crown + 40, st('pace') + .2, end('pace') - .45, { size: 30, track: .06 });

  /* need: what is left to the crown, and the four anchors he would set at 105 a game */
  const needA = op(st('need'), end('need') - .1);
  if (needA > 0) {
    const top = k.out(t, cue.n417 - .3, .9);
    ghost(k.mix(n.yards.value, n.record.value, top), needA);
    const x = gx - 40; type.globalAlpha = needA; line(x, cy, x, k.mix(cy, crown, top), GREEN, 4); line(x - 10, cy, x + 10, cy, GREEN, 4); if (top > .98) line(x - 10, crown, x + 10, crown, GREEN, 4); type.globalAlpha = 1;
    for (let i = 1; i <= n.left.value; i++) tick(gx, P(0, Y(n.yards.value + n.need.value * i))[1], needA * k.out(t, cue.n105 - .1 + (i - 1) * .1, .4), GREEN, 7);
  }
  big(n.toRecord, 60, 1000, cue.n417 - .1, end('need') - .45, { size: 200, count: .9 });
  say('YARDS TO BREAK IT', 64, 1058, cue.n417, end('need') - .45, { size: 40, track: .1 });
  say(k.say('{} PER GAME', n.need), 64, 1106, cue.n105 - .1, end('need') - .45, { size: 40, color: GREEN, track: .1 });
  say(n.record.show(), 60, crown - 14, st('need') + .2, end('need') - .45, { size: 30, track: .06 });

  /* catch: two gauges. His 16 games are the robot's 16 sections; JSN's 17 are knots on his rope, the last above the crown */
  if (on(cue.catch - .2, end('catch'))) {
    const a = op(cue.catch - .2, end('catch') - .1), [mx] = P(RX, 0), [, wy] = P(0, WY);
    type.globalAlpha = a * k.out(t, cue.n16 - .3, .5); line(mx, wy, mx, k.mix(wy, crown, k.out(t, cue.n16 - .3, .9)), '#0b1a2c', 6); line(mx, wy, mx, k.mix(wy, crown, k.out(t, cue.n16 - .3, .9)), '#f0e8d6', 2); type.globalAlpha = 1;
    for (let i = 1; i <= n.jgames.value; i++) {
      const q = a * k.out(t, cue.n16 - .25 + i * .05, .3), [, yy] = P(0, Y(n.record.value * i / n.jgames.value));
      if (q > 0) { type.globalAlpha = q; line(mx - 14, yy, mx + 14, yy, '#0b1a2c', 6); line(mx - 13, yy, mx + 13, yy, '#f0e8d6', 2.4); type.globalAlpha = 1; }
    }
    ghost(n.yards.value + per * n.left.value * k.out(t, cue.gets + .5, .5), a * k.out(t, cue.gets, .4));
    for (let i = 1; i <= n.season.value; i++) {
      const q = a * k.out(t, cue.gets - .05 + i * .05, .3), yd = per * i, yy = Y(yd), [x, y] = P(i <= n.games.value ? ropeX(yy) : c.x - 6, yy), last = i === n.season.value;
      if (q > 0) { type.globalAlpha = q; line(x - 11, y, x + 11, y, last ? LIME : GREEN, last ? 5 : 3.4); type.globalAlpha = 1; }
      if (last && q > 0) { type.save(); type.globalCompositeOperation = 'lighter'; type.globalAlpha = q * (.4 + .6 * k.hit(t, cue.n17, 1.5)); type.fillStyle = k.ball(type, x, y, 26, [[0, 'rgba(160,255,90,.9)'], [1, 'rgba(105,190,40,0)']], x, y); type.fillRect(x - 30, y - 30, 60, 60); type.restore(); }
    }
  }
  say('SMITH-NJIGBA', 60, 330, cue.catch, end('catch') - .45, { size: 30, color: GREEN, track: .1 });
  say(k.say('{} GAMES', n.season), 60, 404, cue.n17 - .1, end('catch') - .45, { font: 'number', size: 64, color: GREEN, track: 0 });
  say(k.say('{} A GAME', n.ypg), 60, 452, cue.at119 - .1, end('catch') - .45, { size: 36, color: GREEN, track: .08 });
  say('CALVIN JOHNSON', 960, 330, cue.catch, end('catch') - .45, { size: 30, align: 'right', track: .1 });
  say(k.say('{} GAMES', n.jgames), 960, 404, cue.n16 - .1, end('catch') - .45, { font: 'number', size: 64, align: 'right', track: 0 });
  say(k.say('{} A GAME', n.jypg), 960, 452, cue.n123 - .1, end('catch') - .45, { size: 36, align: 'right', track: .08 });

  /* kupp: the two highest anyone has climbed */
  const [kpx, kpy] = P(kx, ky), kuA = op(cue.cooper - .2, end('kupp') - .45);
  if (kuA > 0) { type.globalAlpha = kuA * k.out(t, cue.cooper, .8); line(60, kpy, kpx - 22, kpy, '#9c7a2a', 3, [10, 8]); type.globalAlpha = 1; }
  /* a place in the all-time list: its number in a ring, then the yards */
  const place = (rank, y, a, b, color) => {
    if (!on(a, b)) return; const yy = y + lift(a, b); type.globalAlpha = op(a, b); type.strokeStyle = color; type.lineWidth = 3; type.beginPath(); type.arc(88, yy - 22, 27, 0, 7); type.stroke(); type.globalAlpha = 1;
    say(k.rank(rank), 88, y, a, b, { font: 'number', size: 44, color, align: 'center', track: 0 });
  };
  place(1, crown - 30, st('kupp') + .2, end('kupp') - .45, NAVY);
  say(n.record.show(), 132, crown - 30, st('kupp') + .2, end('kupp') - .45, { font: 'number', size: 64, track: 0 });
  say(k.say('CALVIN JOHNSON · 2012 · {} GAMES', n.jgames), 62, crown - 112, st('kupp') + .3, end('kupp') - .45, { size: 30, track: .08 });
  place(2, kpy + 84, cue.cooper - .1, end('kupp') - .45, GOLD);
  big(n.kupp, 132, kpy + 84, cue.cooper - .1, end('kupp') - .45, { size: 64, color: GOLD, count: 1 });
  say(k.say('COOPER KUPP · 2021 · {} GAMES', n.kgames), 62, kpy + 128, cue.kgames - .1, end('kupp') - .45, { size: 30, color: GOLD, track: .08 });
  say(k.say('{} YARDS SHORT', n.short), 62, kpy + 180, cue.short - .1, end('kupp') - .45, { size: 40, color: RUST, track: .1 });

  /* dallas: the short pitch, then the same again above him, and the 2,000 line going grey in the fog */
  if (on(cue.dallas - .3, cue.dream - .3)) {
    const a = op(cue.n32 - .1, cue.dream - .5), [, y0] = P(0, Y(n.yards.value - n.nyg.value)), [, y1] = P(0, Y(n.yards.value - n.nyg.value - n.dal.value)), x = P(ropeX(Y(n.yards.value - n.nyg.value)), 0)[0] - 14, q = k.out(t, cue.n32, .6);
    type.globalAlpha = a; line(352, 905, k.mix(352, x, q), k.mix(905, (y0 + y1) / 2, q), RUST, 3); if (q > .95) dot(x, (y0 + y1) / 2, 4, RUST); type.globalAlpha = 1;
  }
  const againA = op(cue.onemore, end('dallas') - .1) * k.out(t, cue.onemore, .5);
  if (againA > 0) { const [, y1] = P(0, Y(n.yards.value + n.dal.value)); type.globalAlpha = againA; line(gx, cy - 2, gx, y1, '#c2401a', 5); line(gx - 9, y1, gx + 9, y1, '#c2401a', 4); type.globalAlpha = 1; }
  say('EARLIER THIS MONTH', 60, 800, cue.closer, cue.dream - .5, { size: 34, track: .14 });
  big(n.dal, 60, 990, cue.n32 - .1, cue.dream - .5, { size: 200, color: RUST, count: .6 });
  say(k.say('YDS VS DALLAS · DEC 7', n.dal), 64, 1046, cue.n32 + .2, cue.dream - .5, { size: 38, track: .08 });
  say(k.tick(goal), 60, two - 12, cue.dream - .2, end('dallas') - .1, { size: 40, color: GREEN, track: .06, opacity: 1 - .6 * k.out(t, cue.trouble - .2, .8) });
  say('IN TROUBLE', 60, two + 52, cue.trouble - .1, end('dallas') - .1, { size: 34, color: RUST, track: .14 });

  /* philly: the four anchors still to set, the first one on Saturday */
  const phA = op(st('philly') - .1, end('philly') - .1);
  if (phA > 0) {
    ghost(n.record.value, phA * .8);
    const names = ['PHI', 'LAR', 'CAR', 'LAR'];
    for (let i = 1; i <= n.left.value; i++) {
      const [, yy] = P(0, Y(n.yards.value + n.need.value * i)), q = phA * k.out(t, cue.starts - .2 + (i - 1) * .1, .4);
      tick(gx, yy, q, i === 1 ? LIME : GREEN, i === 1 ? 9 + 3 * k.hit(t, cue.saturday, 3) : 7);
      if (i > 1) say(names[i - 1], gx - 22, yy + (i === n.left.value ? -12 : 11), cue.starts - .2 + (i - 1) * .1, end('philly') - .1, { size: 30, color: GREEN, align: 'right', track: .1 });
    }
  }
  const [, ph1] = P(0, Y(n.yards.value + n.need.value));
  say('SATURDAY', gx - 26, ph1 + 18, cue.saturday - .1, end('philly') - .1, { font: 'number', size: 60, color: GREEN, align: 'right', track: 0 });
  say('AT PHILADELPHIA', gx - 26, ph1 + 60, cue.philadelphia - .2, end('philly') - .1, { size: 32, align: 'right', track: .1 });

  /* closer: the whole river. Game 17 above the crown, and the question */
  const clA = op(st('closer') + .3, 99);
  if (clA > 0) {
    ghost(n.yards.value + per * (n.left.value - 1), clA * .9);
    const glow = k.out(t, cue.extra - .1, .6), [, y0] = P(0, Y(n.yards.value + per * (n.left.value - 1))), [, y1] = P(0, Y(n.proj.value));
    if (glow > 0) { type.globalAlpha = clA * glow; line(gx, y0, gx, k.mix(y0, y1, glow), LIME, 5); line(gx - 10, y1, gx + 10, y1, LIME, 5); type.globalAlpha = 1; }
  }
  say(k.say('GAME {}?', n.season), 60, P(0, Y(n.proj.value))[1] + 10, cue.extra - .1, 99, { size: 32, color: GREEN, track: .1 });
  say('AUTOBOT', 540, 566, cue.cautobot - .1, 99, { font: 'number', size: 96, color: GREEN, align: 'center', track: 0 });
  say('OR DECEPTICON?', 540, 636, cue.cdecepticon - .1, 99, { font: 'number', size: 58, color: NAVY, align: 'center', track: 0 });
  say('TELL ME IN THE COMMENTS', 540, 232, cue.tell - .1, 99, { size: 34, align: 'center', track: .12 });

  /* JSN himself, over his lines */
  type.drawImage(s.man, cx - 40 * cam.z, cy - 54 * cam.z, 84 * cam.z, 96 * cam.z);
  const [qx, qy] = P(lx, ly), core = k.blend('#8be04e', '#ff4a1c', red);         // the lamp in his hand: green, or red
  type.fillStyle = k.ball(type, qx, qy, 11 * cam.z * size, [[0, k.alpha(core, .85)], [.45, k.alpha(core, .35)], [1, k.alpha(core, 0)]], qx, qy); type.fillRect(qx - 12 * cam.z * size, qy - 12 * cam.z * size, 24 * cam.z * size, 24 * cam.z * size);
  dot(qx, qy, 2.2 * cam.z, k.blend('#f4ffe4', '#ffd2b8', red));

  const scene = k.pass(SCENE, { far, giant, lamp, wy: WY, sun: SUN, cam: [cam.x, cam.y, cam.z], thick: .55 * k.out(t, cue.trouble - .3, 1.2) * (1 - k.leave(t, st('philly') - .1, .6)), front: .16 }, { to: 'scene' });
  k.finish([scene, 'near', 'type'], { print: .2, paper: .35, grain: .035, vignette: .26, glow: .3, from: .8 });
}
