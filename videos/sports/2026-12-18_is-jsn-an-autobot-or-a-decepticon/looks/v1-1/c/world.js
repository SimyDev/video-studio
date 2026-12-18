/* Redline. The driver's view of a Detroit muscle car in late daylight: through the top of the wheel, the big speedometer in
   its chrome bezel, set in navy vinyl. It counts yards, not miles. The green needle stands at JSN's yards; the red zone starts
   where Megatron's record is, so the gap between the needle and the red is what he still needs. The light comes through the
   windshield from the upper left: bright on the chrome there, the hood's shadow across the top of the dial, the needle's shadow
   down and to the right. A place for a film: the needle climbs with each number, and the camera can lift through the windshield
   to the road ahead. */
const W = 1080, H = 1920, CX = 540, CY = 800, R = 360, DIAL = 318;
const RAD = Math.PI / 180, A0 = -135, SWEEP = 270;
const pt = (a, r) => [CX + r * Math.sin(a * RAD), CY - r * Math.cos(a * RAD)];

/* The road ahead through the glass: evening sky, blue ridges, firs on both sides, the lane line to the horizon. */
const outside = (k) => k.canvas(W, 520, (g) => {
  const r = k.rng(2);
  g.fillStyle = k.ramp(g, 0, 0, 0, 380, [[0, '#4f7aa6'], [.55, '#a9b9c4'], [.85, '#f1c98c'], [1, '#f7dba6']]); g.fillRect(0, 0, W, 520);
  g.fillStyle = k.ball(g, 150, 300, 380, [[0, 'rgba(255,236,190,.95)'], [.3, 'rgba(255,214,150,.45)'], [1, 'rgba(255,200,130,0)']], 150, 300); g.fillRect(0, 0, W, 520);
  k.land(g, (x) => 330 - 70 * Math.exp(-(((x - 780) / 150) ** 2)) + k.hill(x, 4, 10), -10, W + 10, 520, '#9fb0c6');      // a snowy peak far off
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(735, 282); g.lineTo(780, 262); g.lineTo(826, 284); g.lineTo(800, 290); g.lineTo(780, 280); g.lineTo(758, 292); g.fill();
  k.land(g, (x) => 352 + k.hill(x * 2, 7, 8), -10, W + 10, 520, '#7d90a8');
  for (const sd of [-1, 1]) for (let i = 0; i < 70; i++) {
    const u = r(), x = 562 + sd * (30 + u * 520), h = 14 + u * 60 + r() * 18, base = 372 + u * 30, w = h * .3;
    g.fillStyle = k.blend('#1f3a2c', '#7d90a8', .55 * (1 - u)); g.beginPath(); g.moveTo(x, base - h); g.lineTo(x + w, base); g.lineTo(x - w, base); g.fill();
  }
  g.fillStyle = '#4a4f55'; g.beginPath(); g.moveTo(556, 372); g.lineTo(568, 372); g.lineTo(900, 520); g.lineTo(220, 520); g.fill();
  g.strokeStyle = '#f2c84a'; g.lineWidth = 3; g.setLineDash([12, 16]); g.beginPath(); g.moveTo(562, 374); g.lineTo(560, 520); g.stroke(); g.setLineDash([]);
});

/* The dash: navy vinyl with its grain and stitching, the hood over the gauge, the chrome bezel, the cream dial with its ticks and
   red zone, two small gauges cut by the edges of the frame, and a strip of engine-turned aluminium. */
function dash(k, record, top) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(6), ang = (v) => A0 + SWEEP * v / top;
    /* the dash itself */
    g.beginPath(); g.moveTo(-10, 452); g.quadraticCurveTo(540, 356, W + 10, 452); g.lineTo(W + 10, H); g.lineTo(-10, H); g.closePath();
    g.fillStyle = k.ramp(g, 0, 400, 0, H, [[0, '#1d3654'], [.08, '#11263e'], [.5, '#0d1f33'], [1, '#081422']]); g.fill();
    g.strokeStyle = 'rgba(255,226,180,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-10, 454); g.quadraticCurveTo(540, 358, W + 10, 454); g.stroke();
    k.stipple(g, r, 160000, (x, y) => [y > 420 ? .5 : 0, r() < .5 ? '#06101c' : '#2a4666', .35]);
    g.strokeStyle = 'rgba(255,255,255,.025)'; g.lineWidth = 1; for (let y = 470; y < H; y += 5) { g.beginPath(); g.moveTo(0, y + r() * 2); g.lineTo(W, y + r() * 2); g.stroke(); }
    /* the hood around the gauge, with a stitched edge and its shadow on the vinyl below */
    g.fillStyle = k.ball(g, CX, CY + 40, 470, [[0, 'rgba(0,0,0,.55)'], [.8, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,0)']], CX + 20, CY + 60); g.beginPath(); g.arc(CX + 14, CY + 26, 440, 0, 7); g.fill();
    g.fillStyle = k.ramp(g, 0, CY - 420, 0, CY + 420, [[0, '#24405f'], [.3, '#132a44'], [1, '#0a1828']]); g.beginPath(); g.arc(CX, CY, 408, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,230,190,.28)'; g.lineWidth = 3; g.beginPath(); g.arc(CX, CY, 406, Math.PI * 1.05, Math.PI * 1.7); g.stroke();
    g.strokeStyle = 'rgba(214,220,226,.45)'; g.lineWidth = 2; g.setLineDash([9, 7]); g.beginPath(); g.arc(CX, CY, 392, 0, 7); g.stroke(); g.setLineDash([]);
    /* the bezel: polished chrome, bright where the window is */
    const chrome = g.createConicGradient(-.6, CX, CY);
    [[0, '#ffffff'], [.07, '#9aa6b0'], [.16, '#f4f8fb'], [.27, '#4c5862'], [.4, '#dfe6ec'], [.52, '#38424a'], [.64, '#b8c3cb'], [.78, '#56626c'], [.9, '#e9eff3'], [1, '#ffffff']].forEach(([q, c]) => chrome.addColorStop(q, c));
    g.fillStyle = chrome; g.beginPath(); g.arc(CX, CY, R, 0, Math.PI * 2); g.moveTo(CX + DIAL + 10, CY); g.arc(CX, CY, DIAL + 10, 0, Math.PI * 2, true); g.fill();
    g.fillStyle = k.ramp(g, CX - R, CY - R, CX + R, CY + R, [[0, 'rgba(255,250,235,.35)'], [.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,10,30,.45)']]); g.beginPath(); g.arc(CX, CY, R, 0, Math.PI * 2); g.moveTo(CX + DIAL + 10, CY); g.arc(CX, CY, DIAL + 10, 0, Math.PI * 2, true); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(CX, CY, R, 0, 7); g.stroke();
    g.fillStyle = '#15191d'; g.beginPath(); g.arc(CX, CY, DIAL + 10, 0, 7); g.fill();
    /* the dial: cream, a little aged */
    g.fillStyle = k.ball(g, CX, CY, DIAL, [[0, '#fbf5e6'], [.7, '#efe5cc'], [1, '#d9cba8']], CX - 60, CY - 80); g.beginPath(); g.arc(CX, CY, DIAL, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(CX, CY, DIAL, 0, 7); g.clip(); k.stipple(g, r, 60000, (x, y) => [Math.hypot(x - CX, y - CY) > DIAL - 40 ? .4 : .12, '#a8946a', .25]); g.restore();
    /* the red zone, from the record to the end of the dial */
    g.fillStyle = '#c8281e'; g.beginPath(); g.arc(CX, CY, DIAL - 8, (ang(record) - 90) * RAD, (ang(top) - 90) * RAD); g.arc(CX, CY, DIAL - 34, (ang(top) - 90) * RAD, (ang(record) - 90) * RAD, true); g.closePath(); g.fill();
    g.strokeStyle = '#1b1b1b'; g.lineWidth = 2.5; g.beginPath(); g.arc(CX, CY, DIAL - 36, (A0 - 90) * RAD, (A0 + SWEEP - 90) * RAD); g.stroke();
    /* the ticks: short every fifty yards, long every two hundred and fifty, red past the record */
    for (let v = 0; v <= top + 1e-6; v += 50) {
      const a = ang(v), big = v % 250 === 0, [x0, y0] = pt(a, DIAL - 10), [x1, y1] = pt(a, DIAL - (big ? 60 : 32));
      g.strokeStyle = v >= record ? '#c8281e' : '#1b1b1b'; g.lineWidth = big ? 7 : 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
    const [rx0, ry0] = pt(ang(record), DIAL - 6), [rx1, ry1] = pt(ang(record), DIAL - 84); g.strokeStyle = '#c8281e'; g.lineWidth = 8; g.beginPath(); g.moveTo(rx0, ry0); g.lineTo(rx1, ry1); g.stroke();
    /* the odometer window */
    g.fillStyle = '#d7c9a6'; g.beginPath(); g.roundRect(CX - 118, CY + 98, 236, 82, 10); g.fill();
    g.fillStyle = '#121418'; g.beginPath(); g.roundRect(CX - 108, CY + 106, 216, 66, 6); g.fill();
    g.fillStyle = k.ramp(g, 0, CY + 106, 0, CY + 172, [[0, 'rgba(255,255,255,.18)'], [.2, 'rgba(255,255,255,0)'], [.8, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]); g.fillRect(CX - 108, CY + 106, 216, 66);
    /* two small gauges, cut by the edges of the frame */
    for (const [x, y, a] of [[24, 1250, 30], [1056, 1250, -40]]) {
      g.fillStyle = chrome; g.beginPath(); g.arc(x, y, 150, 0, 7); g.fill(); g.fillStyle = '#111417'; g.beginPath(); g.arc(x, y, 128, 0, 7); g.fill();
      g.fillStyle = k.ball(g, x, y, 122, [[0, '#f3ead4'], [1, '#d4c6a2']]); g.beginPath(); g.arc(x, y, 122, 0, 7); g.fill();
      for (let i = 0; i <= 8; i++) { const q = (-60 + i * 15) * RAD; g.strokeStyle = '#1b1b1b'; g.lineWidth = i % 4 ? 2.5 : 5; g.beginPath(); g.moveTo(x + Math.sin(q) * 110, y - Math.cos(q) * 110); g.lineTo(x + Math.sin(q) * (i % 4 ? 94 : 84), y - Math.cos(q) * (i % 4 ? 94 : 84)); g.stroke(); }
      g.strokeStyle = '#d8541e'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a * RAD) * 100, y - Math.cos(a * RAD) * 100); g.stroke();
      g.fillStyle = '#1b1b1b'; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill();
    }
    /* engine-turned aluminium under the gauge */
    g.save(); g.beginPath(); g.rect(150, 1186, 780, 40); g.clip();
    for (let x = 140; x < 950; x += 16) for (const y of [1190, 1206, 1222]) { const s = k.ball(g, x + 8, y, 15, [[0, '#f1f4f6'], [.5, '#9aa4ac'], [1, '#d6dde2']], x + 2, y - 4); g.fillStyle = s; g.beginPath(); g.arc(x + 8, y, 14, 0, 7); g.fill(); }
    g.restore();
    g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.strokeRect(150, 1186, 780, 40);
  }, 2);
}

/* The steering wheel's rim and one spoke, near and out of focus, in the lower left. */
const wheel = (k) => k.canvas(W, H, (g) => {
  g.lineCap = 'round';
  const rim = g.createRadialGradient(120, 2180, 660, 120, 2180, 742); [[0, '#050403'], [.35, '#1d1510'], [.55, '#3a2a1e'], [.7, '#1a120c'], [1, '#050403']].forEach(([q, c]) => rim.addColorStop(q, c));
  g.strokeStyle = rim; g.lineWidth = 84; g.beginPath(); g.arc(120, 2180, 700, Math.PI * 1.36, Math.PI * 1.92); g.stroke();
  g.strokeStyle = 'rgba(255,220,170,.5)'; g.lineWidth = 5; g.beginPath(); g.arc(120, 2180, 722, Math.PI * 1.4, Math.PI * 1.66); g.stroke();
  for (let a = 1.4; a < 1.9; a += .022) { const x = 120 + Math.cos(a * Math.PI) * 742, y = 2180 + Math.sin(a * Math.PI) * 742; g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }     // the finger grips
  g.strokeStyle = k.ramp(g, 0, 1560, 400, 1920, [[0, '#f4f8fb'], [.3, '#9aa6b0'], [.6, '#3a444c'], [1, '#1a2026']]); g.lineWidth = 34; g.beginPath(); g.moveTo(600, 1520); g.lineTo(250, 1960); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(592, 1516); g.lineTo(244, 1950); g.stroke();
});

export function setup(k) {
  const yards = k.stat('jsn_yards'), record = k.stat('record_yards'), top = record.value * 1.2;
  return { yards, record, top, outside: outside(k), dash: dash(k, record.value, top), wheel: wheel(k) };
}

export function draw(k, t, s) {
  const { yards, record, top } = s, back = k.layer('back'), dial = k.layer('dial'), needle = k.layer('needle'), near = k.layer('near'), type = k.layer('type');
  const ang = (v) => A0 + SWEEP * v / top, RED = '#c11f16', INK = '#1b1b1b';

  /* the world outside, soft, drifting a little as the car moves */
  back.save(); back.filter = k.blur(7); back.drawImage(s.outside, -20 + 6 * Math.sin(t * .4), 0, W + 40, 540); back.restore();
  back.fillStyle = k.ramp(back, 0, 150, 0, 270, [[0, 'rgba(10,44,26,.92)'], [.85, 'rgba(10,44,26,.8)'], [1, 'rgba(10,44,26,0)']]); back.fillRect(0, 0, W, 270);     // the sun strip on the glass
  for (const sd of [-1, 1]) {                                                                                                                           // the pillars of the windshield
    const x0 = sd < 0 ? 0 : W; back.fillStyle = k.ramp(back, x0, 0, x0 - sd * 130, 0, [[0, '#0b1624'], [.8, '#152a42'], [1, 'rgba(30,54,84,.9)']]);
    back.beginPath(); back.moveTo(x0, 0); back.lineTo(x0 - sd * 40, 0); back.lineTo(x0 - sd * 150, 470); back.lineTo(x0, 470); back.fill();
  }
  back.drawImage(s.dash, 0, 0, W, H);

  /* what is printed on the dial */
  k.text(dial, 'YDS', CX, CY - 120, { font: 'label', size: 46, align: 'center', color: INK, track: .3 });
  k.text(dial, record.show(), CX + 232, CY + 52, { font: 'odo', size: 62, align: 'right', color: RED });
  k.text(dial, "MEGATRON'S RECORD", CX + 232, CY + 84, { font: 'label', size: 27, align: 'right', color: RED, track: .06 });
  k.text(dial, yards.show(), CX, CY + 159, { font: 'odo', size: 56, align: 'center', color: '#f4f1e8', track: .12 });
  k.text(dial, 'JSN SO FAR', CX, CY + 218, { font: 'label', size: 34, align: 'center', color: '#2f7a14', track: .14 });

  /* the needle, its shadow, the hub, the hood's shadow and the glass */
  const a = ang(yards.value) + .6 * Math.sin(t * 9) * Math.exp(-t), tip = (o, r) => pt(a + o, r);
  const blade = (g, dx, dy) => { const [x0, y0] = tip(0, DIAL - 22), [x1, y1] = tip(90, 9), [x2, y2] = tip(180, 56), [x3, y3] = tip(-90, 9); g.beginPath(); g.moveTo(x0 + dx, y0 + dy); g.lineTo(x1 + dx, y1 + dy); g.lineTo(x2 + dx, y2 + dy); g.lineTo(x3 + dx, y3 + dy); g.closePath(); g.fill(); };
  needle.save(); needle.filter = k.blur(6); needle.fillStyle = 'rgba(40,24,0,.4)'; blade(needle, 12, 16); needle.restore();
  needle.fillStyle = k.ramp(needle, ...tip(-90, 9), ...tip(90, 9), [[0, '#2f7a14'], [.45, '#7fd33c'], [1, '#3f8f1a']]); blade(needle, 0, 0);
  needle.strokeStyle = 'rgba(255,255,255,.6)'; needle.lineWidth = 1.5; needle.beginPath(); needle.moveTo(...tip(0, DIAL - 30)); needle.lineTo(...tip(-60, 6)); needle.stroke();
  needle.fillStyle = 'rgba(0,0,0,.35)'; needle.beginPath(); needle.arc(CX + 6, CY + 8, 46, 0, 7); needle.fill();
  const hub = needle.createConicGradient(-.6, CX, CY); [[0, '#ffffff'], [.2, '#5a646c'], [.45, '#e8eef2'], [.7, '#3a4248'], [1, '#ffffff']].forEach(([q, c]) => hub.addColorStop(q, c));
  needle.fillStyle = hub; needle.beginPath(); needle.arc(CX, CY, 42, 0, 7); needle.fill(); needle.fillStyle = k.ball(needle, CX, CY, 24, [[0, '#ffffff'], [.5, '#9aa4ac'], [1, '#2a3036']]); needle.beginPath(); needle.arc(CX, CY, 24, 0, 7); needle.fill();
  needle.save(); needle.beginPath(); needle.arc(CX, CY, DIAL + 10, 0, 7); needle.clip();
  needle.fillStyle = k.ramp(needle, 0, CY - DIAL, 0, CY - DIAL + 210, [[0, 'rgba(10,16,30,.55)'], [.6, 'rgba(10,16,30,.18)'], [1, 'rgba(10,16,30,0)']]); needle.fillRect(0, CY - DIAL - 10, W, 230);
  needle.globalCompositeOperation = 'lighter';
  needle.fillStyle = k.ramp(needle, CX - 300, CY - 300, CX + 100, CY + 100, [[0, 'rgba(255,248,230,0)'], [.35, 'rgba(255,248,230,.16)'], [.42, 'rgba(255,248,230,.03)'], [.6, 'rgba(255,248,230,0)']]); needle.fillRect(CX - DIAL, CY - DIAL, DIAL * 2, DIAL * 2);
  needle.strokeStyle = 'rgba(255,250,235,.55)'; needle.lineWidth = 7; needle.beginPath(); needle.arc(CX, CY, DIAL - 2, Math.PI * 1.08, Math.PI * 1.36); needle.stroke();
  needle.restore();

  /* the wheel, near and soft */
  near.save(); near.filter = k.blur(6); near.drawImage(s.wheel, 0, 0, W, H); near.restore();

  /* the question on the sun strip, and the name in chrome on the dash */
  k.text(type, 'AUTOBOT OR DECEPTICON?', 540, 232, { font: 'label', size: 74, align: 'center', color: '#f4fbef', track: .06 });
  type.save(); type.shadowColor = 'rgba(0,0,0,.65)'; type.shadowOffsetX = 8; type.shadowOffsetY = 12; type.shadowBlur = 14;
  k.text(type, 'JSN', 548, 1316, { font: 'number', size: k.fill('JSN', 560), align: 'center', turn: -4, color: k.ramp(type, 0, -176, 0, 14, [[0, '#ffffff'], [.3, '#cfe2f2'], [.5, '#6c8296'], [.53, '#1f2c38'], [.62, '#7c8c9a'], [.85, '#e8eef2'], [1, '#aab6c0']]), edge: '#08121e', edgeWidth: 5 });
  type.restore();
  type.save(); type.globalCompositeOperation = 'lighter'; const gl = .8 + .2 * Math.sin(t * 2);
  for (const [x, y, L] of [[372, 1186, 46], [742, 1226, 30]]) { type.strokeStyle = `rgba(255,255,255,${.9 * gl})`; type.lineWidth = 3; type.beginPath(); type.moveTo(x - L, y); type.lineTo(x + L, y); type.moveTo(x, y - L); type.lineTo(x, y + L); type.stroke(); type.fillStyle = k.ball(type, x, y, 16, [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']], x, y); type.fillRect(x - 16, y - 16, 32, 32); }
  type.restore();

  k.finish(['back', 'dial', 'needle', 'near', 'type'], { print: .12, paper: .12, grain: .03, vignette: .34, glow: .25, from: .82 });
}
