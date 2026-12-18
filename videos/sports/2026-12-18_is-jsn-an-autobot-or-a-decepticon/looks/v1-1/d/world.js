/* Big shoes to fill. A beach on Puget Sound from straight above, the tide washing in at the top. A giant robot has walked here:
   its footprint, pressed deep into the wet sand, is as long as Megatron's record, from the heel to the tips of its three toes.
   JSN's cleat prints walk up its floor from the heel and stop as far up it as his yards, where the ball lies. A line scratched
   beside it with a stick measures both, and the rest is written in the sand too. The sand is a heightfield lit by a low sun
   from the upper left; water stands in the deepest prints. The robot's foot is drawn from scratch.
   A place for a film: the camera can follow the steps up from the heel, and the tide can come in over everything at the end. */
const W = 1080, H = 1920, RAD = Math.PI / 180;
const FX = 744, FY = 852, TURN = -4 * RAD, HEEL = 520, TOE = -520;      // the footprint: its middle, its turn, heel and claw tips along it
const at = (lx, ly) => [FX + lx * Math.cos(TURN) - ly * Math.sin(TURN), FY + lx * Math.sin(TURN) + ly * Math.cos(TURN)];
const along = (q) => HEEL + (TOE - HEEL) * q;                           // from the heel (0) to the claw tips (1)

/* One robot footprint, in local units, white for deep: a rounded heel, a narrower arch, a wide ball, three stubby toes with
   claws in front, and a boot's lugs that stood up and pressed less. */
function sole(g) {
  const shape = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  g.fillStyle = 'rgb(196,196,196)';
  g.beginPath(); g.roundRect(-150, 290, 300, 230, [30, 30, 150, 150]); g.fill();
  shape([[-150, 310], [150, 310], [134, 170], [150, 60], [206, -20], [206, -250], [-206, -250], [-206, -20], [-150, 60], [-134, 170]]); g.fill();
  for (const x of [-138, 0, 138]) { g.beginPath(); g.roundRect(x - 62, -448, 124, 214, [52, 52, 8, 8]); g.fill(); }
  g.fillStyle = 'rgb(240,240,240)'; for (const x of [-138, 0, 138]) { shape([[x - 30, -440], [x + 30, -440], [x + 6, -520], [x - 6, -520]]); g.fill(); }
  g.strokeStyle = 'rgb(138,138,138)'; g.lineWidth = 26; g.lineJoin = 'round'; g.lineCap = 'round';
  const chevron = (y, w) => { g.beginPath(); g.moveTo(-w, y + 34); g.lineTo(0, y); g.lineTo(w, y + 34); g.stroke(); };
  for (const y of [-222, -144, -66]) chevron(y, 168);
  for (const y of [350, 428]) chevron(y, 118);
  g.lineWidth = 20; for (const x of [-138, 0, 138]) { g.beginPath(); g.moveTo(x - 34, -350); g.lineTo(x + 34, -350); g.stroke(); }
}

/* How deep the sand is pressed: this footprint, the toes of the other foot behind it, and JSN's prints on the floor of this one. */
function depth(k, reach) {
  const raw = k.canvas(W, H, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.save(); g.translate(FX - 380, FY + 1290); g.rotate(TURN + 3 * RAD); sole(g); g.restore();
    g.save(); g.translate(FX, FY); g.rotate(TURN); sole(g);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0, y = HEEL - 70; y > reach + 20; i++, y -= 100) {
      const x = i % 2 ? 40 : -40;
      g.save(); g.translate(x, y); g.rotate((i % 2 ? 5 : -5) * RAD);
      g.fillStyle = 'rgb(58,58,58)'; g.beginPath(); g.ellipse(0, -18, 17, 27, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 22, 13, 17, 0, 0, 7); g.fill(); g.fillRect(-11, -8, 22, 28);
      g.fillStyle = 'rgb(40,40,40)'; for (const [cx, cy] of [[-8, -34], [8, -34], [-10, -16], [10, -16], [0, -2], [-7, 26], [7, 26]]) { g.beginPath(); g.arc(cx, cy, 4, 0, 7); g.fill(); }
      g.restore();
    }
    g.restore();
  });
  return k.canvas(W, H, (g) => { g.filter = 'blur(5px)'; g.drawImage(raw, 0, 0, W, H); });
}

/* The sand's colour before the light: a little darker in patches, shells and pebbles, a strand of kelp near the water. */
const ground = (k) => k.canvas(W, H, (g) => {
  const r = k.rng(14);
  g.fillStyle = '#d6c6a4'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, rr = 60 + r() * 220; g.fillStyle = k.ball(g, x, y, rr, [[0, `rgba(${r() < .5 ? '160,140,110' : '236,226,200'},.22)`], [1, 'rgba(0,0,0,0)']], x, y); g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  k.stipple(g, r, 260000, () => [.5, r() < .5 ? '#8a7a60' : '#f4ead2', .35]);
  for (let i = 0; i < 90; i++) { const x = r() * W, y = 320 + r() * (H - 320); g.fillStyle = ['#efe7da', '#b9a48a', '#6f6a66', '#e8d9c0'][Math.floor(r() * 4)]; g.beginPath(); g.ellipse(x, y, 2 + r() * 5, 1.5 + r() * 3, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(58,62,34,.85)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(1100, 300); g.bezierCurveTo(1000, 330, 1010, 268, 900, 300); g.stroke();
  g.lineWidth = 2.5; g.strokeStyle = 'rgba(88,92,40,.8)'; for (let i = 0; i < 7; i++) { const x = 920 + i * 26; g.beginPath(); g.moveTo(x, 300 - 6 * Math.sin(i)); g.quadraticCurveTo(x + 14, 330 + 10 * Math.sin(i * 2), x + 30, 322); g.stroke(); }
});

export function setup(k) {
  const yards = k.stat('jsn_yards'), record = k.stat('record_yards'), reach = along(yards.value / record.value);
  return { yards, record, reach, dep: depth(k, reach), ground: ground(k) };
}

const BEACH = `
float pressed(vec2 p){ return at(dep,p).r; }
float scratched(vec2 p){ return at(sand,p).a*.36+(at(sand,p+vec2(2.5,0.)).a+at(sand,p-vec2(2.5,0.)).a+at(sand,p+vec2(0.,2.5)).a+at(sand,p-vec2(0.,2.5)).a)*.16; }
float shore(vec2 p){ return 252.+26.*sin(p.x*.006+1.3)+12.*sin(p.x*.017+t*.6)+16.*sin(t*.5); }
float height(vec2 p){
  float rip=sin(p.x*.05+p.y*.016+5.*n(p*.003))*.5+.5;
  return .32*rip+.18*n(p*.04)-pressed(p)*1.25-scratched(p)*.34; }
vec4 pixel(vec2 p){
  float e=2.5, hx=height(p+vec2(e,0.))-height(p-vec2(e,0.)), hy=height(p+vec2(0.,e))-height(p-vec2(0.,e));
  vec3 N=normalize(vec3(-hx*3.2,-hy*3.2,1.)), L=normalize(vec3(-.62,-.58,.53));
  float dif=clamp(dot(N,L),0.,1.), d=pressed(p), sc=scratched(p), edge=shore(p);
  vec3 sand=at(grain,p).rgb;
  float wet=smoothstep(edge+330.,edge+40.,p.y);
  vec3 c=sand*mix(vec3(1.),vec3(.62,.6,.58),wet);
  c*=mix(vec3(.58,.62,.72),vec3(1.2,1.1,.95),dif);
  c*=1.-.36*d-.5*sc;
  c=mix(c,c*vec3(.86,.88,.9),smoothstep(.5,.75,d));
  vec3 sky=vec3(.80,.85,.88);
  float sheen=pow(clamp(N.z,0.,1.),40.)*wet; c=mix(c,sky*.9,sheen*.25+wet*.08);
  float pool=smoothstep(.86,.93,d);
  vec3 water=mix(c*.8,sky*.78,.45)+vec3(.08)*smoothstep(.6,.9,n(vec2(p.x*.05,p.y*.05-t*.3)));
  c=mix(c,water,pool*.7);
  float film=smoothstep(edge+46.,edge,p.y);
  c=mix(c,mix(c,sky,.55),film*.75);
  if(p.y<edge){
    float deep=clamp((edge-p.y)/240.,0.,1.);
    vec3 sea=mix(vec3(.62,.70,.68),vec3(.25,.37,.40),deep);
    sea+=vec3(.10,.11,.11)*smoothstep(.55,.9,n(vec2(p.x*.012,p.y*.05+t*.4)));
    float foam=smoothstep(.45,.8,n(vec2(p.x*.03,p.y*.08-t*.7)))*smoothstep(edge-70.,edge-4.,p.y);
    float lines=smoothstep(.7,.95,n(vec2(p.x*.008+3.,(p.y+t*20.)*.06)))*(1.-deep*.5);
    c=mix(sea,vec3(.96,.97,.95),clamp(foam*.9+lines*.4,0.,1.));
    c=mix(c,vec3(.98),smoothstep(edge-12.,edge-2.,p.y)*.85);
  }
  return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { yards, record, reach } = s, sand = k.layer('sand'), things = k.layer('things');
  const INK = '#3a2e22';

  /* the measuring line, scratched beside the print, with a tick at the heel, at JSN and at the toe */
  const off = -292, [a0, b0] = at(off, HEEL), [a1, b1] = at(off, TOE), tick = (ly) => { const [x, y] = at(off + 18, ly), [x2, y2] = at(off - 34, ly); sand.beginPath(); sand.moveTo(x, y); sand.lineTo(x2, y2); sand.stroke(); return [x2, y2]; };
  sand.strokeStyle = INK; sand.lineCap = 'round'; sand.lineWidth = 7; sand.beginPath(); sand.moveTo(a0, b0); sand.lineTo(a1, b1); sand.stroke();
  sand.lineWidth = 7; tick(HEEL); const [tx, ty] = tick(TOE), [jx, jy] = tick(reach);
  for (let i = 0; i < 6; i++) { const gx = 880 + i * 34 + 10 * Math.sin(i * 2), gy = 1180 - i * 70; sand.lineWidth = 3; for (const q of [-.5, 0, .5]) { sand.beginPath(); sand.moveTo(gx, gy); sand.lineTo(gx + 16 * Math.sin(q - .3), gy - 16 * Math.cos(q - .3)); sand.stroke(); } }   // a gull walked by

  /* what is written in the sand */
  k.text(sand, record.show(), tx - 12, ty + 30, { font: 'number', size: 104, align: 'right', color: INK });
  k.text(sand, "Megatron's record", tx - 12, ty + 80, { font: 'label', size: 42, align: 'right', color: INK, fit: tx - 84 });
  k.text(sand, yards.show(), jx - 12, jy + 30, { font: 'number', size: 104, align: 'right', color: INK });
  k.text(sand, 'JSN so far', jx - 12, jy + 80, { font: 'label', size: 42, align: 'right', color: INK });
  k.text(sand, 'JSN', 78, 1118, { font: 'number', size: k.fill('JSN', 330), color: INK, turn: -4 });
  k.text(sand, 'Autobot or', 82, 1206, { font: 'label', size: 62, color: INK, turn: -4 });
  k.text(sand, 'Decepticon?', 90, 1292, { font: 'label', size: 62, color: INK, turn: -4 });

  const view = k.pass(BEACH, { dep: s.dep, sand, grain: s.ground }, { to: 'view' });

  /* the ball where JSN's steps stop, with its shadow down and to the right */
  const [bx, by] = at(84, reach + 10), lean = -28 * RAD;
  things.save(); things.translate(bx + 14, by + 16); things.rotate(lean); things.filter = k.blur(5); things.fillStyle = 'rgba(40,30,20,.45)'; things.beginPath(); things.ellipse(0, 0, 60, 34, 0, 0, 7); things.fill(); things.restore();
  things.save(); things.translate(bx, by); things.rotate(lean);
  things.fillStyle = k.ball(things, 0, 0, 62, [[0, '#c57a46'], [.45, '#8a4a22'], [1, '#3e1c0a']], -18, -14); things.beginPath(); things.moveTo(-60, 0); things.bezierCurveTo(-40, -40, 40, -40, 60, 0); things.bezierCurveTo(40, 40, -40, 40, -60, 0); things.fill();
  things.strokeStyle = 'rgba(30,12,4,.7)'; things.lineWidth = 2; things.beginPath(); things.moveTo(-58, 0); things.bezierCurveTo(-30, 6, 30, 6, 58, 0); things.stroke();
  things.strokeStyle = '#f6f1e6'; things.lineWidth = 4; things.beginPath(); things.moveTo(-18, -14); things.lineTo(18, -14); things.stroke(); things.lineWidth = 3;
  for (let i = -2; i <= 2; i++) { things.beginPath(); things.moveTo(i * 7, -20); things.lineTo(i * 7, -8); things.stroke(); }
  things.fillStyle = 'rgba(255,240,220,.35)'; things.beginPath(); things.ellipse(-20, -16, 20, 6, -.1, 0, 7); things.fill();
  things.restore();

  k.finish([view, things], { print: .1, paper: .25, grain: .03, vignette: .32, glow: .15, from: .85 });
}
