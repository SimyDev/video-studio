/* Rookie card. A collector's desk at night under one lamp from the upper left. A long box holds the draft class as cards, one for
   every pick, standing in a row from the front of the box to the back. His is the last one: pulled up out of the back of the box,
   a foil rookie card with a quarterback in silhouette and his pick as the big number behind him. Red label tape on the box asks the
   question. Room for the camera: down into the box along the row of cards (Brady's and Purdy's are in there too), across the desk. */
const CX = 572, CY = 530, CW = 600, CH = 840, TURN = .055, ART = 560;   // ART: where the picture ends and the name plate begins        // his card: its middle, its size, how it leans
const BX0 = 196, BX1 = 884, BACK = 866, FX0 = 112, FX1 = 968, FRONT = 1096, BOTTOM = 1376;   // the box: its back rim, its front rim, the bottom of its front

/* The quarterback: a silhouette in the moment before the throw, ball cocked behind the helmet, the other arm pointing downfield. */
function quarterback(g, k, ink) {
  g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
  const limb = (pts, w0, w1) => { for (let i = 1; i < pts.length; i++) { g.lineWidth = k.mix(w0, w1, i / (pts.length - 1)); g.beginPath(); g.moveTo(...pts[i - 1]); g.lineTo(...pts[i]); g.stroke(); } };
  g.beginPath(); g.moveTo(-74, -146); g.bezierCurveTo(-70, -176, -20, -186, 10, -184); g.bezierCurveTo(50, -186, 82, -170, 84, -140); g.bezierCurveTo(84, -116, 66, -100, 58, -84);
  g.bezierCurveTo(52, -40, 46, -6, 40, 22); g.lineTo(-24, 26); g.bezierCurveTo(-34, -10, -44, -60, -56, -96); g.bezierCurveTo(-70, -110, -76, -126, -74, -146); g.fill();        // shoulder pads and torso
  g.beginPath(); g.moveTo(-36, -196); g.bezierCurveTo(-36, -246, 30, -256, 44, -214); g.bezierCurveTo(50, -196, 46, -180, 34, -172); g.lineTo(-22, -168); g.bezierCurveTo(-34, -174, -36, -186, -36, -196); g.fill();   // helmet
  g.lineWidth = 5; for (const [a, b, c, d] of [[40, -210, 64, -204], [42, -194, 66, -190], [36, -180, 60, -178], [62, -206, 62, -176]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }   // facemask
  g.lineWidth = 22; g.beginPath(); g.moveTo(0, -176); g.lineTo(6, -150); g.stroke();                                               // neck
  limb([[-60, -150], [-108, -160], [-118, -236]], 44, 32); g.beginPath(); g.ellipse(-116, -246, 20, 16, 0, 0, 7); g.fill();          // throwing arm and hand
  g.beginPath(); g.ellipse(-108, -276, 30, 17, -.75, 0, 7); g.fill();                                                               // the ball
  limb([[66, -140], [116, -126], [164, -144]], 40, 26); g.beginPath(); g.ellipse(176, -148, 16, 12, -.3, 0, 7); g.fill();            // the arm that points, and its glove
  g.beginPath(); g.moveTo(-34, 8); g.bezierCurveTo(-10, -4, 30, -4, 48, 10); g.lineTo(54, 56); g.lineTo(-40, 56); g.fill();         // hips
  limb([[24, 30], [76, 112], [92, 206]], 56, 34); g.beginPath(); g.moveTo(74, 200); g.lineTo(130, 214); g.quadraticCurveTo(136, 228, 120, 230); g.lineTo(76, 228); g.fill();   // front leg and cleat
  limb([[-18, 34], [-66, 116], [-128, 186]], 56, 32); g.beginPath(); g.moveTo(-150, 172); g.lineTo(-104, 196); g.lineTo(-118, 212); g.lineTo(-162, 196); g.fill();           // back leg and cleat
}

/* The card's picture: a brown and orange ground with rays of light, and the frame. The number and the name are written on top. */
const cardArt = (k) => k.canvas(CW, CH, (g, w, h) => {
  g.fillStyle = k.ramp(g, 0, 0, w, h, [[0, '#e8e8ee'], [.4, '#a8acb8'], [.6, '#f4f4f8'], [1, '#8a8e9a']]); g.beginPath(); g.roundRect(0, 0, w, h, 16); g.fill();     // silver border
  g.save(); g.beginPath(); g.rect(18, 18, w - 36, ART - 18); g.clip();
  g.fillStyle = k.ramp(g, 0, 18, 0, ART, [[0, '#ff7a26'], [.5, '#d0480e'], [1, '#5a200a']]); g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) { g.save(); g.translate(w * .62, 380); g.rotate(i * .39); g.fillStyle = k.alpha('#ffe2b0', i % 2 ? .12 : .03); g.beginPath(); g.moveTo(0, 0); g.lineTo(1200, -110); g.lineTo(1200, 110); g.fill(); g.restore(); }
  const sun = g.createRadialGradient(w * .62, 380, 10, w * .62, 380, 300); sun.addColorStop(0, k.alpha('#fff0c8', .55)); sun.addColorStop(1, k.alpha('#ffb060', 0)); g.fillStyle = sun; g.fillRect(0, 0, w, h);
  g.fillStyle = k.ramp(g, 0, ART - 90, 0, ART, [[0, k.alpha('#2a1206', 0)], [1, k.alpha('#2a1206', .7)]]); g.fillRect(0, ART - 90, w, 90);       // the ground he stands on
  g.restore();
  g.strokeStyle = '#2a1206'; g.lineWidth = 4; g.strokeRect(18, 18, w - 36, ART - 18);
  // the name plate, a brown band with an orange stripe
  g.fillStyle = k.ramp(g, 0, ART, 0, h - 18, [[0, '#4a2412'], [1, '#1a0a04']]); g.fillRect(18, ART, w - 36, h - 18 - ART);
  g.fillStyle = '#ff5a14'; g.fillRect(18, ART, w - 36, 9); g.fillStyle = '#fff0dc'; g.fillRect(18, ART + 9, w - 36, 3);
  // the rookie shield, top left
  g.save(); g.translate(w - 76, ART - 74); g.fillStyle = k.ramp(g, -40, -46, 40, 46, [[0, '#fff2c0'], [.5, '#d8a840'], [1, '#8a6010']]); g.beginPath(); g.moveTo(-40, -44); g.lineTo(40, -44); g.lineTo(40, 8); g.quadraticCurveTo(40, 36, 0, 52); g.quadraticCurveTo(-40, 36, -40, 8); g.fill(); g.strokeStyle = '#5a3a08'; g.lineWidth = 3; g.stroke(); g.restore();
}, 2);
const cardFigure = (k) => k.canvas(CW, CH, (g, w) => {
  g.save(); g.translate(w / 2 + 14, ART - 4 - 230 * .66); g.scale(.66, .66); g.save(); g.translate(6, -4); quarterback(g, k, '#ffd8a0'); g.restore(); quarterback(g, k, '#1c0c06'); g.restore();   // a rim of light on his right
}, 2);

/* The box: kraft cardboard, the cards standing in it from the front to the back, and its front panel. */
const box = (k, cards) => k.canvas(1080, 1920, (g) => {
  const r = k.rng(17), y = (q) => k.mix(FRONT - 8, BACK + 4, q), xl = (yy) => k.mix(FX0, BX0, (FRONT - yy) / (FRONT - BACK)), xr = (yy) => k.mix(FX1, BX1, (FRONT - yy) / (FRONT - BACK));
  g.save(); g.filter = 'blur(30px)'; g.fillStyle = k.alpha('#000000', .7); g.beginPath(); g.moveTo(FX0 + 60, BOTTOM + 10); g.lineTo(FX1 + 70, BOTTOM + 10); g.lineTo(FX1 + 30, BOTTOM + 70); g.lineTo(FX0 + 90, BOTTOM + 70); g.fill(); g.restore();
  // the back wall and the sides, inside
  g.fillStyle = '#5a3e24'; g.beginPath(); g.moveTo(BX0, BACK - 40); g.lineTo(BX1, BACK - 40); g.lineTo(BX1, BACK); g.lineTo(BX0, BACK); g.fill();
  g.fillStyle = k.ramp(g, FX0, 0, BX0, 0, [[0, '#8a6038'], [1, '#6a4a2c']]); g.beginPath(); g.moveTo(FX0, FRONT); g.lineTo(BX0, BACK - 40); g.lineTo(BX0, BACK); g.lineTo(FX0, FRONT + 40); g.fill();
  g.fillStyle = k.ramp(g, BX1, 0, FX1, 0, [[0, '#4a321c'], [1, '#3a2614']]); g.beginPath(); g.moveTo(FX1, FRONT); g.lineTo(BX1, BACK - 40); g.lineTo(BX1, BACK); g.lineTo(FX1, FRONT + 40); g.fill();
  // the cards, from the back to the front: each a top edge with a little of its face below it
  for (let i = cards - 1; i >= 0; i--) {
    const q = i / Math.max(1, cards), yy = y(q ** .85), a = xl(yy) + 10, b = xr(yy) - 10, lean = (r() - .5) * 3, tone = r();
    const face = k.blend(['#7a3418', '#24345a', '#1e4a34', '#6a5420', '#4a4440'][Math.floor(r() * 5)], '#000000', .2 + q * .35);
    g.fillStyle = k.ramp(g, a, 0, b, 0, [[0, k.blend(face, '#000000', .45)], [.3, k.blend(face, '#ffd8a8', .18 + tone * .12)], [1, k.blend(face, '#000000', .6)]]);
    g.fillRect(a, yy + lean, b - a, 12);
    g.fillStyle = k.ramp(g, a, 0, b, 0, [[0, k.alpha('#d8d0c4', .35)], [.3, k.alpha('#fff4e4', .85 - q * .4)], [1, k.alpha('#a8a098', .3)]]); g.fillRect(a, yy + lean, b - a, 1.6);    // its white edge
    g.fillStyle = k.alpha('#000000', .3 + q * .2); g.fillRect(a, yy + lean + 9, b - a, 3);
    if (i === Math.floor(cards * .42)) {        // a cardboard divider with a tab, standing a little higher than the cards
      g.fillStyle = k.ramp(g, a, 0, b, 0, [[0, '#7a5530'], [.3, '#c89a64'], [1, '#5a3c20']]); g.fillRect(a - 4, yy - 10, b - a + 8, 16); g.beginPath(); g.roundRect(a + 60, yy - 44, 150, 40, [8, 8, 0, 0]); g.fill();
      g.fillStyle = k.alpha('#fff4e0', .5); g.fillRect(a + 62, yy - 44, 146, 2); g.fillRect(a - 4, yy - 10, b - a + 8, 2);
    }
  }
  // the front panel, with the light from the upper left
  g.fillStyle = k.ramp(g, FX0, 0, FX1, 0, [[0, '#c8955e'], [.5, '#a87a48'], [1, '#6a4826']]); g.fillRect(FX0, FRONT, FX1 - FX0, BOTTOM - FRONT);
  g.fillStyle = k.ramp(g, 0, FRONT, 0, BOTTOM, [[0, k.alpha('#ffffff', .12)], [.1, k.alpha('#ffffff', 0)], [1, k.alpha('#000000', .3)]]); g.fillRect(FX0, FRONT, FX1 - FX0, BOTTOM - FRONT);
  g.fillStyle = '#e8c08a'; g.fillRect(FX0, FRONT - 3, FX1 - FX0, 6);
  for (let i = 0; i < 40; i++) { g.strokeStyle = k.alpha('#5a3a1a', .12); g.lineWidth = 1; const yy = FRONT + r() * (BOTTOM - FRONT); g.beginPath(); g.moveTo(FX0, yy); g.lineTo(FX1, yy + (r() - .5) * 6); g.stroke(); }
  g.fillStyle = k.alpha('#2a1808', .5); g.beginPath(); g.ellipse(CX, FRONT + 52, 70, 24, 0, 0, 7); g.fill();          // the finger hole
  g.fillStyle = '#1a0e06'; g.beginPath(); g.ellipse(CX, FRONT + 50, 64, 20, 0, 0, 7); g.fill();
  k.stipple(g, r, 90000, (x, yy) => [yy > FRONT ? .35 : 0, '#3a2210', .3]);
});

/* The desk: dark walnut, the pool of the lamp on it, a top loader lying close to the lens. */
const loader = (k) => k.canvas(520, 380, (g) => {
  g.filter = 'blur(6px)'; g.save(); g.translate(260, 190); g.rotate(.35);
  g.fillStyle = k.alpha('#000000', .5); g.beginPath(); g.roundRect(-170, -120, 360, 260, 14); g.fill();
  g.fillStyle = k.alpha('#d8e4f0', .25); g.beginPath(); g.roundRect(-180, -136, 360, 260, 14); g.fill();
  g.fillStyle = '#e8e0d4'; g.fillRect(-160, -120, 320, 230); g.fillStyle = k.ramp(g, -150, -110, 150, 100, [[0, '#7a3a18'], [1, '#2a1006']]); g.fillRect(-146, -106, 292, 202);
  g.save(); g.beginPath(); g.rect(-146, -106, 292, 202); g.clip();
  g.strokeStyle = k.alpha('#ff7a30', .45); g.lineWidth = 3; for (let i = -12; i < 12; i++) { g.beginPath(); g.moveTo(-146 + i * 26, -106); g.lineTo(-146 + i * 26 + 202, 96); g.stroke(); g.beginPath(); g.moveTo(146 - i * 26, -106); g.lineTo(146 - i * 26 - 202, 96); g.stroke(); }
  g.restore();
  g.fillStyle = k.alpha('#ffffff', .35); g.fillRect(-176, -132, 352, 8); g.restore();
}, 1);

const DESK = `
vec4 pixel(vec2 p){
  vec3 c=mix(vec3(.035,.04,.06),vec3(.10,.08,.08),smoothstep(0.,1300.,p.y));
  c+=vec3(1.,.72,.42)*.22*exp(-length((p-vec2(430.,560.))*vec2(1.,.8))/420.);
  float wall=smoothstep(1330.,1360.,p.y);
  if(p.y>1340.){ float d=p.y-1340.; float gr=fb(vec2(p.x*.004+d*.0006,d*.03)); vec3 wood=mix(vec3(.10,.05,.03),vec3(.22,.11,.06),gr); wood*=1.+.6*exp(-length((p-vec2(420.,1420.))*vec2(.6,1.6))/300.);
    wood+=vec3(.9,.6,.3)*.05*smoothstep(.6,.9,n(vec2(p.x*.01,d*.2))); c=mix(c,wood,wall); }
  for(int i=0;i<40;i++){ float f=float(i); vec2 q=vec2(h(vec2(f,1.))*1080.,mod(h(vec2(f,2.))*1400.-t*(8.+f*.4),1400.)); c+=vec3(1.,.85,.6)*.18*smoothstep(3.,0.,length(p-q))*smoothstep(900.,200.,length(q-vec2(400.,500.))); }
  c=over(c,at(world,p));
  float m=at(foil,p).a;
  if(m>0.){ float band=fract((p.x*.9+p.y*.6)*.0016+t*.05+fb(p*.006)*.5); vec3 holo=.5+.5*cos(6.2832*(band+vec3(0.,.33,.67)));
    float sweep=exp(-pow((p.x-p.y*.55-mod(t*120.,1400.)+300.)/70.,2.));
    c+=m*(holo*.16+vec3(1.,.95,.85)*sweep*.35); }
  return vec4(c,1.); }`;

export function setup(k) {
  const pick = k.stat('shedeur_draft_pick');
  return { art: cardArt(k), figure: cardFigure(k), box: box(k, pick.value - 1), loader: loader(k) };
}

export function draw(k, t, s) {
  const pick = k.stat('shedeur_draft_pick'), world = k.layer('world'), type = k.layer('type'), foil = k.layer('foil'), top = k.layer('top'), front = k.layer('front');
  const lift = 10 * k.out(t, 0, 1.4) + 4 * Math.sin(t * .8), turn = TURN + .01 * Math.sin(t * .6);
  const card = (g) => { g.translate(CX, CY - lift); g.rotate(turn); g.translate(-CW / 2, -CH / 2); };
  /* his card, standing up out of the back of the box */
  world.save(); world.filter = k.blur(26); world.fillStyle = k.alpha('#000000', .55); world.translate(CX + 30, CY + 30 - lift); world.rotate(turn); world.fillRect(-CW / 2, -CH / 2, CW, CH); world.restore();
  world.save(); card(world); world.drawImage(s.art, 0, 0, CW, CH); world.restore();
  foil.save(); card(foil); foil.fillStyle = '#ffffff'; foil.fillRect(18, 18, CW - 36, ART - 18); foil.restore();
  type.save(); card(type);
  k.text(type, pick.show(), CW / 2 - 6, 248, { font: 'number', size: 300, color: '#fff2dc', align: 'center', fit: CW - 150, edge: '#6a2408', edgeWidth: 6 });
  type.restore();
  top.save(); card(top); top.drawImage(s.figure, 0, 0, CW, CH);
  k.text(top, 'RC', CW - 76, ART - 60, { font: 'number', size: 40, color: '#3a2406', align: 'center' });
  k.text(top, 'SHEDEUR SANDERS', CW / 2, ART + 66, { font: 'number', size: 52, color: '#fff4e0', align: 'center', fit: CW - 70 });
  k.text(top, pick.label.upper(), CW / 2, ART + 124, { font: 'label', size: 24, color: '#ffb47a', align: 'center', fit: CW - 90, track: .08 });
  top.restore();
  /* the box in front of it, and the tape on the box */
  top.drawImage(s.box, 0, 0, 1080, 1920);
  top.save(); top.translate(CX, 1262); top.rotate(-.025);
  top.fillStyle = k.alpha('#000000', .4); top.fillRect(-300, -40, 610, 88);
  top.fillStyle = k.ramp(top, 0, -44, 0, 44, [[0, '#e0342a'], [.5, '#c4161c'], [1, '#8a0c10']]); top.fillRect(-306, -46, 612, 88);
  for (const x of [-306, 306]) { top.fillStyle = '#8a0c10'; for (let y = -46; y < 42; y += 11) { top.beginPath(); top.moveTo(x, y); top.lineTo(x + (x < 0 ? 6 : -6), y + 5); top.lineTo(x, y + 11); top.fill(); } }
  k.text(top, 'THE NEXT PURDY?', 1, 22, { font: 'tape', size: 56, color: '#fff0ea', align: 'center', track: .14, fit: 560, edge: '#7a0a0e', edgeWidth: 2 });
  top.restore();
  front.drawImage(s.loader, 640, 1560, 520, 380);
  const view = k.pass(DESK, { world, foil }, { to: 'desk' });
  k.finish([view, type, 'top', front], { print: .15, paper: .15, grain: .04, vignette: .45, glow: .3, from: .82 });
}
