/* Varsity patch. Close on the chest of a brown wool varsity jacket, a lamp from the upper left. The pick is sewn on as a big
   orange chenille number with a brown and a cream felt border, his name is stitched under it in satin script, and the question
   is on a pin-back button by the collar. Leather sleeve on the right, snaps down the left, a striped knit collar at the top.
   Room for the camera: down the snaps, across the patch, over the shoulder to the sleeve. */
const W = 1080, H = 1920;
const NUM = [452, 868];                 // the chenille number's baseline
const PIN = [792, 336, 124];            // the button

/* What is sewn and pinned on the wool, except the words: the collar, the sleeve, the snaps, the button, the felt strip, a pocket. */
const art = (k) => k.canvas(W, H, (g) => {
  const r = k.rng(3);
  // the knit collar: a band of ribbing across the top, brown with two orange stripes, curving down to the snaps on the left
  const collar = () => { g.beginPath(); g.moveTo(-10, -10); g.lineTo(W + 10, -10); g.lineTo(W + 10, 120); g.bezierCurveTo(700, 190, 330, 170, 200, 300); g.bezierCurveTo(150, 350, 130, 420, 124, 470); g.lineTo(-10, 470); g.closePath(); };
  g.save(); g.filter = 'blur(10px)'; g.fillStyle = k.alpha('#000000', .6); g.translate(8, 14); collar(); g.fill(); g.restore();
  g.save(); collar(); g.clip();
  g.fillStyle = '#3a2216'; g.fillRect(0, 0, W, H);
  for (const [a, b] of [[44, 70], [92, 118]]) { g.strokeStyle = '#f07020'; g.lineWidth = b - a; g.beginPath(); g.moveTo(-20, 420 + a * .2); g.bezierCurveTo(140 - a, 200 - a * .4, 600, 120 - a * .9, W + 20, 40 - a * .6); g.stroke(); }
  for (let x = -60; x < W + 60; x += 9) { g.strokeStyle = k.alpha('#000000', .32); g.lineWidth = 3; g.beginPath(); g.moveTo(x, -10); g.lineTo(x - 70, 480); g.stroke(); g.strokeStyle = k.alpha('#ffd8b0', .07); g.lineWidth = 2; g.beginPath(); g.moveTo(x + 4, -10); g.lineTo(x - 66, 480); g.stroke(); }
  g.fillStyle = k.ramp(g, 0, 0, W, 300, [[0, k.alpha('#ffe0b0', .12)], [1, k.alpha('#000000', .35)]]); g.fillRect(0, 0, W, 480);
  g.restore();
  // the front edge of the jacket and its snaps: brass, lit on the upper left
  g.fillStyle = k.alpha('#000000', .35); g.fillRect(120, 470, 10, H);
  g.strokeStyle = k.alpha('#d8b890', .35); g.setLineDash([9, 7]); g.lineWidth = 2; g.beginPath(); g.moveTo(108, 480); g.lineTo(108, H); g.stroke(); g.setLineDash([]);
  for (let y = 600; y < H; y += 380) { g.fillStyle = k.alpha('#000000', .5); g.beginPath(); g.arc(72, y + 8, 28, 0, 7); g.fill(); g.fillStyle = k.ball(g, 64, y, 28, [[0, '#fff4cc'], [.3, '#e8b860'], [.8, '#9a6a24'], [1, '#5a3a10']]); g.beginPath(); g.arc(64, y, 28, 0, 7); g.fill(); g.strokeStyle = '#6a4818'; g.lineWidth = 2.5; g.beginPath(); g.arc(64, y, 14, 0, 7); g.stroke(); }
  // the leather sleeve on the right: cream, with a stitched seam and a soft sheen
  g.save(); g.beginPath(); g.moveTo(900, 140); g.bezierCurveTo(940, 600, 960, 1300, 1000, 1960); g.lineTo(W + 10, 1960); g.lineTo(W + 10, 100); g.closePath(); g.clip();
  g.fillStyle = k.ramp(g, 900, 0, 1080, 0, [[0, '#a8957a'], [.3, '#e8dcc4'], [.6, '#f6eedc'], [1, '#b8a68a']]); g.fillRect(880, 0, 220, H);
  g.filter = 'blur(22px)'; for (let i = 0; i < 4; i++) { g.strokeStyle = k.alpha('#7a6548', .3); g.lineWidth = 18 + r() * 20; const y = 420 + i * 380 + r() * 120; g.beginPath(); g.moveTo(900, y); g.quadraticCurveTo(990, y + 50, W + 20, y + 10 + r() * 60); g.stroke(); } g.filter = 'none';
  g.restore();
  g.strokeStyle = k.alpha('#1a0c06', .65); g.lineWidth = 7; g.beginPath(); g.moveTo(900, 140); g.bezierCurveTo(940, 600, 960, 1300, 1000, 1960); g.stroke();
  g.setLineDash([10, 8]); g.strokeStyle = '#d8c09a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(918, 150); g.bezierCurveTo(958, 600, 978, 1300, 1018, 1960); g.stroke(); g.setLineDash([]);
  // the felt strip under the name, cream, its edges stitched
  g.save(); g.translate(512, 1214); g.rotate(-.012);
  g.fillStyle = k.alpha('#000000', .4); g.filter = 'blur(8px)'; g.fillRect(-340 + 8, -44 + 10, 680, 92); g.filter = 'none';
  g.fillStyle = k.ramp(g, -340, -44, 340, 48, [[0, '#f6ead2'], [1, '#d8c6a4']]); g.fillRect(-340, -44, 680, 92);
  g.setLineDash([9, 7]); g.strokeStyle = '#7a4a2a'; g.lineWidth = 2.5; g.strokeRect(-328, -32, 656, 68); g.setLineDash([]);
  g.restore();
  // the button: a shadow on the wool, a cream face with an orange rim, a glossy highlight
  const [px, py, pr] = PIN;
  g.save(); g.filter = 'blur(14px)'; g.fillStyle = k.alpha('#000000', .6); g.beginPath(); g.arc(px + 16, py + 22, pr, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#c8501a'; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill();
  g.fillStyle = k.ramp(g, px - pr, py - pr, px + pr, py + pr, [[0, '#fff6e4'], [1, '#e0cca8']]); g.beginPath(); g.arc(px, py, pr - 16, 0, 7); g.fill();
  g.strokeStyle = '#f4e6cc'; g.lineWidth = 2; g.beginPath(); g.arc(px, py, pr - 8, 0, 7); g.stroke();
  g.fillStyle = k.ramp(g, px - pr, py - pr, px + pr, py + pr, [[0, k.alpha('#ffffff', .0)], [.5, k.alpha('#000000', 0)], [1, k.alpha('#000000', .25)]]); g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill();
}, 1);

/* The wool, the felt, the chenille and the embroidery, all made from the layers where the words are written. */
const SEW = `
float A(vec2 q){ return at(badge,q).a; }
float E(vec2 q){ return at(emb,q).a; }
float grow(vec2 p,float r){ float m=0.; for(int i=0;i<32;i++){ float a=float(i)*.19635; m=max(m,A(p+r*vec2(cos(a),sin(a)))); } return m; }
float growE(vec2 p,float r){ float m=0.; for(int i=0;i<12;i++){ float a=float(i)*.5236; m=max(m,E(p+r*vec2(cos(a),sin(a)))); } return m; }
vec4 pixel(vec2 p){
  /* the wool: fibres, a soft fold or two, lit from the upper left by a lamp that moves a little */
  vec2 lamp=vec2(120.+50.*sin(t*.4),160.);
  float fall=pow(clamp(1.-length(p-lamp)/1900.,0.,1.),1.3);
  float fibre=.86+.16*fb(p*.035)+.10*n(p*.6)+.05*n(p*1.7);
  float fold=.92+.10*smoothstep(-.4,.9,sin(p.x*.007+p.y*.0015+fb(p*.0025)*3.));
  vec3 wool=vec3(.33,.19,.11)*fibre*fold*(.42+.95*fall);
  vec3 c=over(wool,at(art,p));
  /* the patch: its shadow on the wool, the cream felt, the brown felt, the stitches, the chenille */
  float sh=grow(p-vec2(12.,18.),36.); c*=1.-.5*sh*(1.-grow(p,36.));
  float outer=grow(p,36.), inner=grow(p,18.), core=A(p);
  float feltn=.9+.1*fb(p*.08)+.06*(h(floor(p))-.5);
  vec3 cream=vec3(.95,.90,.80)*feltn*(.75+.4*fall), brown=vec3(.36,.20,.12)*feltn*(.8+.4*fall);
  c=mix(c,cream,outer); c=mix(c,brown,inner);
  float seam=smoothstep(.2,.5,grow(p,28.))*(1.-smoothstep(.5,.8,grow(p,24.)));
  c=mix(c,vec3(.45,.26,.14),seam*step(.45,fract((p.x+p.y*.6)/11.))*.9);
  vec2 w=p+4.*vec2(n(p*.11),n(p*.11+7.)); vec2 cell=fract(w/3.8)-.5; float loop=smoothstep(.5,.1,length(cell+.25*vec2(h(floor(w/3.8))-.5,h(floor(w/3.8)+3.)-.5)));
  float loops=.70+.22*loop+.22*n(p*.28)+.10*n(p*.9);
  float lit=clamp(.5+(A(p+vec2(-9.,-9.))-A(p+vec2(9.,9.)))*.9,0.,1.);
  float puff=(A(p+vec2(14.,0.))+A(p-vec2(14.,0.))+A(p+vec2(0.,14.))+A(p-vec2(0.,14.)))*.25;
  vec3 chen=vec3(.97,.44,.10)*loops*(.6+.45*puff)*(.72+.6*lit)*(.7+.5*fall);
  chen+=vec3(1.,.75,.45)*pow(loop,3.)*.12*lit;
  c=mix(c,chen,core);
  /* the name in satin stitch: threads on a slant, a sheen, a dark edge, a little shadow */
  float e=E(p), eo=growE(p,5.), es=growE(p-vec2(4.,6.),5.);
  c*=1.-.4*es*(1.-eo);
  c=mix(c,vec3(.16,.08,.04),eo*(1.-e));
  float sat=.78+.22*sin((p.x*.7-p.y*1.2))+.25*smoothstep(.3,1.,sin((p.x+p.y)*.012+t*.6));
  float elit=clamp(.5+(E(p+vec2(-3.,-3.))-E(p+vec2(3.,3.)))*.8,0.,1.);
  c=mix(c,vec3(1.,.55,.18)*sat*(.75+.5*elit),e);
  return vec4(c,1.); }`;

export function setup(k) { return { art: art(k) }; }

export function draw(k, t, s) {
  const pick = k.stat('shedeur_draft_pick');
  const art = k.layer('art'), patch = k.layer('patch'), emb = k.layer('emb'), type = k.layer('type');
  art.drawImage(s.art, 0, 0, W, H);
  // the number, sewn on: the shader makes chenille and felt out of where it is written
  k.text(patch, pick.show(), NUM[0], NUM[1], { font: 'number', size: 480, color: '#ffffff', align: 'center', fit: 660 });
  // his name in script under it, stitched
  k.text(emb, 'Shedeur', 476, 1074, { font: 'script', size: 190, color: '#ffffff', align: 'center', fit: 560, turn: -5 });
  // what the number counts, on the felt strip; the question on the button
  k.text(type, pick.label.upper(), 512, 1229, { font: 'label', size: 40, color: '#4a2a18', align: 'center', track: .08, fit: 600, turn: -.7 });
  k.text(type, 'THE NEXT', PIN[0], PIN[1] - 6, { font: 'label', size: 44, color: '#4a2a18', align: 'center', track: .06, fit: 172, turn: 6 });
  k.text(type, 'PURDY?', PIN[0] - 4, PIN[1] + 56, { font: 'number', size: 54, color: '#c8501a', align: 'center', fit: 164, turn: 6 });
  // the gloss of the button, over its words
  type.save(); type.globalCompositeOperation = 'source-over'; type.fillStyle = k.alpha('#ffffff', .22); type.beginPath(); type.ellipse(PIN[0] - 40, PIN[1] - 60, 70, 30, -.5, 0, 7); type.fill(); type.restore();
  const view = k.pass(SEW, { art, badge: patch, emb }, { to: 'view' });
  k.finish([view, type], { print: .12, paper: .15, grain: .04, vignette: .35, glow: .12, from: .8 });
}
