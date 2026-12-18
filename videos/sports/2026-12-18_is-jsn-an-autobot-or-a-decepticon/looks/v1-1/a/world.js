/* Climbing Megatron. A colossal robot in Lions blue and silver stands knee-deep in a misty river at dawn, where it has stood
   since 2012: from the water to the top of its head is the record. JSN is a small climber in Seahawks navy and green, hanging
   on its shoulder as high up it as the yards he has, with his rope down to his boat. The sun is low on the left, behind the
   fog, so the robot is lit from behind: dark plates with a warm edge on their left. Drawn from scratch: no character or
   insignia from any toy. A place for a film: the camera can rise along the rope to the climber, circle the red visor, or pull
   back over the water past the bridge. */
const W = 1080, H = 1920, WY = 1300;                 // the water line
const CY = 470, RX = 664;                             // the top of the robot's head, and its middle
const S = (WY - CY) / 900;                            // the robot is drawn 900 high, and scaled to the frame
const SUN = [150, 1110];
const FOG = '#c3cbcb', LIT = '#ffd7a0', DARK = '#0d1922', BLUE = '#2a5674', STEEL = '#76838d', JOINT = '#46525b';

/* The robot, painted once. Units: 0 is the top of its head, 900 the water, x from its middle. */
function giant(k, climber) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(11);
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
      /* the leg: a shin wider at the foot, a knee guard, an armoured thigh */
      let [a, b] = span(24, 176); shape([[X(30), 796], [X(156), 796], [X(176), 990], [X(18), 990]]); g.fillStyle = across(a, b, BLUE); g.fill(); rim(a, b);
      seam(X(26), 862, X(166), 862); seam(X(92), 806, X(96), 990); rivets(X(42), 812, X(146), 812, 6);
      g.fillStyle = k.ramp(g, 0, 850, 0, 905, [[0, 'rgba(40,52,30,0)'], [.6, 'rgba(40,52,30,.55)'], [1, 'rgba(28,36,22,.85)']]); shape([[X(28), 850], [X(166), 850], [X(176), 990], [X(18), 990]]); g.fill();   // the river's mark
      [a, b] = span(40, 146); g.beginPath(); g.roundRect(a, 600, b - a, 170, 14); g.fillStyle = across(a, b, BLUE); g.fill(); rim(a, b, 5);
      seam(a + 4, 690, b - 4, 690); rivets(X(54), 616, X(132), 616, 4);
      [a, b] = span(36, 154); shape([[X(44), 756], [X(144), 756], [X(156), 800], [X(98), 836], [X(36), 800]]); g.fillStyle = across(a, b, STEEL); g.fill(); rim(a, b, 4);
      shade(X(92), 590, 90, 26, .5);
    }
    /* the hips, the belly and the chest */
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
    /* the round plate in the middle of the chest: empty and scratched, as if a badge had been torn off */
    g.beginPath(); g.arc(0, 268, 54, 0, 7); g.fillStyle = k.ball(g, 0, 268, 54, [[0, k.blend(STEEL, LIT, .4)], [.6, STEEL], [1, JOINT]], -28, 240); g.fill();
    g.beginPath(); g.arc(0, 268, 39, 0, 7); g.fillStyle = k.ramp(g, 0, 229, 0, 307, [[0, '#0a141b'], [1, '#22323d']]); g.fill();
    for (let i = 0; i < 30; i++) { const a = r() * 7, d = r() * 32, L = 6 + r() * 14; g.strokeStyle = k.alpha('#9fb0bb', .2 + r() * .3); g.lineWidth = 1; g.beginPath(); g.moveTo(Math.cos(a) * d, 268 + Math.sin(a) * d); g.lineTo(Math.cos(a) * d + L * Math.cos(a + 1.3), 268 + Math.sin(a) * d + L * Math.sin(a + 1.3)); g.stroke(); }
    for (let i = 0; i < 5; i++) rust(-30 + i * 15, 304);

    for (const sd of [-1, 1]) {
      const X = (x) => sd * x, span = (a, b) => [Math.min(X(a), X(b)), Math.max(X(a), X(b))];
      /* the arm hangs down beside the body, the big hand half closed over the water */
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

      /* the shoulder: a big shell with a steel rim, set high, so the head sits low between them */
      const cx = X(206);
      g.beginPath(); g.ellipse(cx, 222, 116, 116, 0, Math.PI, 0); g.lineTo(cx + 110, 286); g.quadraticCurveTo(cx, 314, cx - 110, 286); g.closePath();
      g.fillStyle = k.ball(g, cx - 10, 200, 170, [[0, k.blend(BLUE, LIT, .35)], [.3, k.blend(BLUE, LIT, .06)], [.68, k.blend(BLUE, DARK, .35)], [1, k.blend(BLUE, DARK, .72)]], cx - 80, 130); g.fill();
      g.beginPath(); g.ellipse(cx, 222, 116, 116, 0, Math.PI, 0); rim(cx - 116, cx + 116, 9, 1);
      g.beginPath(); g.moveTo(cx - 114, 262); g.quadraticCurveTo(cx, 304, cx + 114, 262); g.strokeStyle = across(cx - 116, cx + 116, STEEL); g.lineWidth = 16; g.stroke();
      for (let i = 0; i <= 8; i++) { const u = i / 8, x = (1 - u) ** 2 * (cx - 108) + 2 * u * (1 - u) * cx + u * u * (cx + 108), y = (1 - u) ** 2 * 262 + 2 * u * (1 - u) * 300 + u * u * 262; rivet(x, y - 1); }
      seam(cx - 104, 190, cx + 104, 190); seam(cx - 70, 140, cx + 70, 140);
      moss(cx - 90, cx + 60, 112, 150, 260);
    }

    /* the yoke, and the head: an angular silver helmet, low between the shoulders, with a red visor and a grille */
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

    /* patina: blotches of rust, grime, bare metal and algae over the paint, and scratches where the light catches */
    g.save(); g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 260; i++) {
      const x = RX - 330 + r() * 660, y = CY + r() * (WY - CY), rr = 10 + r() * 50, c = ['110,56,24', '8,18,26', '196,206,212', '74,88,52', '8,18,26'][Math.floor(r() * 5)];
      g.fillStyle = k.ball(g, x, y, rr, [[0, `rgba(${c},.22)`], [1, `rgba(${c},0)`]], x, y); g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    for (let i = 0; i < 160; i++) { const x = RX - 300 + r() * 380, y = CY + r() * 700, L = 4 + r() * 12, a = r() * 3; g.strokeStyle = `rgba(255,236,206,${.15 + r() * .25})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
    g.restore();

    /* the weather of fourteen years: dots of shade away from the sun, and the fog thick around the legs */
    k.stipple(g, r, 170000, (x) => [.12 + .5 * k.sat((x - RX + 40) / 340), DARK, .3]);
    k.stipple(g, r, 40000, (x) => [.22 * k.sat((RX - x) / 280), '#f3dcb6', .25]);
    k.mist(g, CY + 430, WY, FOG, .6);
    g.save(); g.resetTransform(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = k.alpha('#a9b8c0', .2); g.fillRect(0, 0, W, H); g.restore();

    /* the climber's rope, down to his boat */
    const { x, y } = climber, bx = x - 26;
    g.strokeStyle = 'rgba(246,232,204,.95)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - 6, y + 6); g.quadraticCurveTo(x - 34, (y + WY) / 2, bx + 4, WY - 13); g.stroke();
    g.fillStyle = '#26401f'; g.beginPath(); g.moveTo(bx - 42, WY - 13); g.lineTo(bx + 36, WY - 13); g.quadraticCurveTo(bx + 30, WY + 2, bx + 12, WY + 4); g.lineTo(bx - 30, WY + 4); g.quadraticCurveTo(bx - 44, WY - 2, bx - 42, WY - 13); g.fill();
    g.fillStyle = 'rgba(255,224,176,.6)'; g.fillRect(bx - 42, WY - 14, 78, 2);
  }, 2);
}

/* JSN: a climber in a green jacket and a navy pack, one hand on the shoulder's rim, reaching up. */
const climberArt = (k) => k.canvas(70, 80, (g) => {
  g.translate(34, 56);
  const limb = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  limb([[-2, -6], [-8, 6], [-2, 16]], 5, '#0b1a2c'); limb([[2, -6], [10, 2], [17, -1]], 5, '#0b1a2c');
  g.fillStyle = '#0b1a2c'; g.beginPath(); g.roundRect(-13, -30, 10, 18, 3); g.fill();
  g.fillStyle = k.ramp(g, -8, 0, 8, 0, [[0, '#c4f78c'], [.35, '#69be28'], [1, '#2f6a12']]); g.beginPath(); g.moveTo(-7, -30); g.lineTo(5, -31); g.lineTo(7, -6); g.lineTo(-6, -4); g.closePath(); g.fill();
  limb([[3, -26], [11, -40], [17, -47]], 4.5, '#5aa822'); limb([[-3, -22], [7, -14], [9, -6]], 4.5, '#4c9620');
  g.fillStyle = '#0b1a2c'; g.beginPath(); g.arc(17.5, -48, 3, 0, 7); g.fill();
  g.fillStyle = k.ball(g, 1, -37, 6.5, [[0, '#ffffff'], [.6, '#c9d2d8'], [1, '#6b7883']]); g.beginPath(); g.arc(1, -37, 6.2, 0, 7); g.fill();
  g.fillStyle = '#f4ffe4'; g.beginPath(); g.arc(6.5, -38.5, 1.8, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,232,190,.85)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-7, -30); g.lineTo(-6, -5); g.stroke();
}, 3);

/* The far shore at the horizon, deep in the fog: a long suspension bridge, low hills and the stacks of old plants. */
const distant = (k) => k.canvas(W, H, (g) => {
  const r = k.rng(4);
  k.land(g, (x) => WY - 30 - Math.abs(k.hill(x, 2, 24)), -10, W + 10, WY + 2, '#9eabb1');
  g.fillStyle = '#8f9da4';
  for (let x = 540; x < W; x += 30 + r() * 50) { const h = 30 + r() * 90; g.fillRect(x, WY - h, 26 + r() * 40, h); if (r() < .45) g.fillRect(x + 8, WY - h - 70 - r() * 60, 9, 140); }
  const deck = WY - 58, towers = [40, 330], top = deck - 230;
  g.strokeStyle = '#80909a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-20, deck); g.lineTo(600, deck); g.stroke();
  for (const x of towers) { g.fillStyle = '#788893'; g.fillRect(x - 8, top, 6, deck - top + 50); g.fillRect(x + 6, top, 6, deck - top + 50); for (const y of [top + 20, top + 90, top + 160]) g.fillRect(x - 8, y, 20, 5); }
  const cable = (x0, y0, x1, y1, sag) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40; g.lineTo(k.mix(x0, x1, u), k.mix(y0, y1, u) + sag * 4 * u * (1 - u)); } g.stroke(); return (u) => [k.mix(x0, x1, u), k.mix(y0, y1, u) + sag * 4 * u * (1 - u)]; };
  g.lineWidth = 2.4; const main = cable(towers[0], top + 4, towers[1], top + 4, 190); cable(towers[1], top + 4, 640, deck - 6, -14);
  g.lineWidth = 1.1; for (let i = 1; i < 26; i++) { const [x, y] = main(i / 26); g.beginPath(); g.moveTo(x, y); g.lineTo(x, deck); g.stroke(); }
  k.mist(g, WY - 300, WY, FOG, .7);
});

/* What is near: two firs at the right edge, a dark bank with reeds and a boulder at the bottom left. */
const near = (k) => k.canvas(W, H, (g) => {
  const r = k.rng(9);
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
  fir(1046, 560, 1960, 150, '#0c171c'); fir(944, 880, 1960, 112, '#0f1b21');
  k.land(g, (x) => 1770 - 70 * Math.exp(-((x / 200) ** 2)) + k.hill(x * 4, 3, 8) + Math.max(0, x - 230) ** 2 * .012, -10, 470, 1960, '#0b1216');
  g.fillStyle = k.ball(g, 110, 1790, 150, [[0, '#3b464b'], [.35, '#1b2428'], [1, '#090e11']], 40, 1720); g.beginPath(); g.moveTo(-10, 1880); g.lineTo(20, 1760); g.lineTo(90, 1712); g.lineTo(190, 1730); g.lineTo(250, 1800); g.lineTo(240, 1900); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,214,160,.28)'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 1760); g.lineTo(90, 1712); g.lineTo(150, 1720); g.stroke();
  for (let i = 0; i < 70; i++) {
    const x = r() * 380, base = 1790 + r() * 60, h = 60 + r() * 190, bend = (r() - .35) * 50;
    g.strokeStyle = r() < .3 ? '#1a2320' : '#0e1517'; g.lineWidth = 1.5 + r() * 2; g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x + bend * .2, base - h * .6, x + bend, base - h); g.stroke();
    if (r() < .18) { g.fillStyle = '#2a2018'; g.beginPath(); g.ellipse(x + bend * .8, base - h * .85, 3.4, 13, bend * .01, 0, 7); g.fill(); }
  }
});

export function setup(k) {
  const yards = k.stat('jsn_yards'), record = k.stat('record_yards');
  const y = WY - (WY - CY) * yards.value / record.value, dy = (y - CY) / S - 222;            // how high JSN is, on the robot
  const x = RX + S * (-206 - 116 * Math.sqrt(Math.max(0, 1 - (dy / 116) ** 2)));             // the outer edge of the shoulder there
  const climber = { x: x - 12, y };
  return { yards, record, climber, giant: giant(k, climber), man: climberArt(k), distant: distant(k), near: near(k) };
}

const SCENE = `
vec3 sky(vec2 p){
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
  vec3 c=sky(p); c=over(c,at(words,p));
  float wisp=fb(vec2(p.x*.0024-t*.02,p.y*.012+3.));
  c=mix(c,vec3(.84,.86,.85),smoothstep(.56,.86,wisp)*.3*smoothstep(150.,420.,p.y)*smoothstep(760.,480.,p.y));
  c=over(c,at(distant,p)); c=over(c,at(giant,p)); c+=at(lamp,p).rgb;
  float band=exp(-pow((p.y-1010.)/70.,2.)), fb1=fb(vec2(p.x*.004+t*.03,p.y*.02));
  c=mix(c,vec3(.80,.83,.83),band*(.18+.5*smoothstep(.4,.8,fb1)));
  float low=smoothstep(wy-480.,wy,p.y), f=fb(vec2(p.x*.0032-t*.025,p.y*.011));
  return mix(c,vec3(.82,.84,.84),low*(.14+.44*smoothstep(.35,.8,f))); }
vec4 pixel(vec2 p){
  if(p.y<wy) return vec4(world(p),1.);
  float d=p.y-wy;
  float w=(n(vec2(p.x*.018,d*.11+t*.7))-.5)*(3.+d*.045)+(n(vec2(p.x*.065,d*.38-t*1.2))-.5)*(1.2+d*.018);
  vec2 q=vec2(p.x+w,wy-d*1.05-abs(w)*.9);
  vec3 c=world(vec2(q.x,max(q.y,0.)))*mix(vec3(.84,.88,.89),vec3(.42,.50,.55),smoothstep(0.,620.,d));
  c+=vec3(.12,.10,.07)*smoothstep(.8,.96,n(vec2(p.x*.012+2.,d*.22-t*.5)))*exp(-d/260.);
  c=mix(c,vec3(.80,.83,.83),exp(-d/26.)*.5);
  return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { yards, record, climber } = s, words = k.layer('words'), lamp = k.layer('lamp'), near = k.layer('near'), type = k.layer('type');
  const NAVY = '#11263a', GREEN = '#2d7712';

  /* the name in the sky, behind the fog, and the question over it */
  k.text(words, 'AUTOBOT OR DECEPTICON?', 510, 192, { font: 'label', size: 40, align: 'center', color: NAVY, track: .14 });
  k.text(words, 'JSN', 510, 438, { font: 'number', size: k.fill('JSN', 690), align: 'center', color: k.ramp(words, 0, -236, 0, 0, [[0, '#0b1d2b'], [1, '#1c3a50']]) });
  for (let i = 0; i < 5; i++) {                                     // gulls round the head, for scale
    const gx = 560 + 260 * Math.cos(i * 1.7 + t * .12) + 40 * i, gy = 560 + 120 * Math.sin(i * 2.3) + 8 * Math.sin(t * 1.1 + i), w = 7 - i * .6, f = 3 * Math.sin(t * 5 + i * 2);
    words.strokeStyle = 'rgba(32,46,56,.62)'; words.lineWidth = 1.5; words.beginPath(); words.moveTo(gx - w, gy - 2); words.quadraticCurveTo(gx - w / 2, gy - 5 + f, gx, gy); words.quadraticCurveTo(gx + w / 2, gy - 5 + f, gx + w, gy - 2); words.stroke();
  }

  /* the red visor, breathing */
  const vx = RX, vy = CY + 79 * S, breath = .8 + .2 * Math.sin(t * 1.6), V = (pts) => { lamp.beginPath(); pts.forEach(([x, y], i) => (i ? lamp.lineTo(vx + x * S, vy + y * S) : lamp.moveTo(vx + x * S, vy + y * S))); lamp.closePath(); lamp.fill(); };
  lamp.save(); lamp.globalCompositeOperation = 'lighter'; lamp.filter = k.blur(10); lamp.fillStyle = `rgba(255,70,30,${.8 * breath})`; V([[-54, -15], [0, -1], [54, -15], [54, -1], [0, 15], [-54, -1]]);
  lamp.filter = 'none'; lamp.fillStyle = `rgba(255,170,110,${breath})`; V([[-50, -11], [0, 2], [50, -11], [50, -5], [0, 9], [-50, -5]]); lamp.restore();

  const scene = k.pass(SCENE, { words, distant: s.distant, giant: s.giant, lamp, wy: WY, sun: SUN }, { to: 'scene' });
  near.drawImage(s.near, 0, 0, W, H);

  /* JSN on the shoulder with his lamp lit; the line of the record from the crown */
  const mx = climber.x, my = climber.y;
  type.drawImage(s.man, mx - 40, my - 54, 84, 96);
  type.save(); type.globalCompositeOperation = 'lighter'; type.fillStyle = k.ball(type, mx + 6, my - 56, 30, [[0, 'rgba(225,255,185,.95)'], [.3, 'rgba(140,230,90,.35)'], [1, 'rgba(105,190,40,0)']], mx + 6, my - 56); type.fillRect(mx - 26, my - 88, 64, 64); type.restore();
  type.save(); type.lineCap = 'round';
  type.setLineDash([12, 9]); type.lineWidth = 3; type.strokeStyle = NAVY; type.beginPath(); type.moveTo(372, CY); type.lineTo(RX - 56 * S, CY); type.stroke();
  type.setLineDash([]); type.lineWidth = 4; type.beginPath(); type.moveTo(RX - 52 * S, CY); type.lineTo(RX + 52 * S, CY); type.stroke();
  type.lineWidth = 3; type.strokeStyle = GREEN; type.beginPath(); type.moveTo(300, my + 64); type.lineTo(mx - 22, my + 6); type.stroke();
  type.fillStyle = GREEN; type.beginPath(); type.arc(mx - 22, my + 6, 4, 0, 7); type.fill();
  type.restore();

  /* the two numbers, on the open fog at the left */
  let w = k.text(type, record.show(), 60, 506, { font: 'number', size: 80, color: NAVY });
  k.text(type, 'YDS', 70 + w, 506, { font: 'label', size: 32, color: NAVY, track: .06 });
  k.text(type, "MEGATRON'S RECORD", 62, 544, { font: 'label', size: 27, color: NAVY, track: .1 });
  w = k.text(type, yards.show(), 60, my + 140, { font: 'number', size: 80, color: GREEN });
  k.text(type, 'YDS', 70 + w, my + 140, { font: 'label', size: 32, color: GREEN, track: .06 });
  k.text(type, 'JSN SO FAR', 62, my + 178, { font: 'label', size: 27, color: GREEN, track: .1 });

  k.finish([scene, 'near', 'type'], { print: .2, paper: .35, grain: .035, vignette: .26, glow: .3, from: .8 });
}
