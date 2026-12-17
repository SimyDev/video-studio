/* The waiting list. Packers fans know about waiting: this is a three-ink risograph poster of a line of fans in the snow at dusk,
   waiting at the ticket booth outside a stadium bowl that glows green. One fan for every place in the NFC, down to Green Bay's:
   the fan at the back of the line, closest to us, in green and gold, with a picket sign of the record. A rope hangs where the
   playoff spots run out. Each ink is a layer of its own: blue, yellow and green, printed in dots, a little off register.
   Room for the camera: up the line to the booth, and on to the stadium, where every step of the path can be another poster. */
import { poster } from './draw.js';
const HOR = 880, HMAN = 520;
const place = (i, n) => { const q = (n - i) / (n - 1); return { x: 800 - 440 * q, y: 1300 - 340 * q, s: 1 - .5 * q }; };     // Green Bay's place is nearest, the first place is at the booth

/* A fan seen from behind: boots, legs, a puffy parka with its quilting, arms, head, a hat. All one ink. */
function fan(g, x, y, s, kind) {
  const H = HMAN * s, P = new Path2D(), w = (kind.wide ?? 1);
  const E = (cx, cy, rx, ry) => { P.moveTo(cx + rx, cy); P.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); };
  P.roundRect(x - .1 * H * w, y - .4 * H, .085 * H, .39 * H, .03 * H); P.roundRect(x + .015 * H * w, y - .4 * H, .085 * H, .39 * H, .03 * H);
  E(x - .06 * H * w, y - .015 * H, .065 * H, .028 * H); E(x + .06 * H * w, y - .015 * H, .065 * H, .028 * H);
  P.moveTo(x - .16 * H * w, y - .74 * H); P.quadraticCurveTo(x, y - .82 * H, x + .16 * H * w, y - .74 * H); P.quadraticCurveTo(x + .2 * H * w, y - .55 * H, x + .19 * H * w, y - .34 * H); P.quadraticCurveTo(x, y - .31 * H, x - .19 * H * w, y - .34 * H); P.quadraticCurveTo(x - .2 * H * w, y - .55 * H, x - .16 * H * w, y - .74 * H); P.closePath();
  if (kind.raise !== -1) P.roundRect(x - .23 * H * w, y - .72 * H, .07 * H, .32 * H, .035 * H);
  if (kind.raise !== 1) P.roundRect(x + .16 * H * w, y - .72 * H, .07 * H, .32 * H, .035 * H);
  E(x, y - .86 * H, .07 * H, .078 * H);
  if (kind.hat === 'hood') { E(x, y - .87 * H, .095 * H, .095 * H); }
  else if (kind.hat === 'flaps') { E(x, y - .9 * H, .08 * H, .06 * H); P.roundRect(x - .085 * H, y - .9 * H, .04 * H, .1 * H, .02 * H); P.roundRect(x + .045 * H, y - .9 * H, .04 * H, .1 * H, .02 * H); }
  else { E(x, y - .9 * H, .075 * H, .06 * H); E(x, y - .975 * H, .034 * H, .034 * H); }
  if (kind.raise) { const d = kind.raise; P.moveTo(x + d * .1 * H, y - .76 * H); P.lineTo(x + d * .2 * H, y - .74 * H); P.lineTo(x + d * .3 * H, y - 1.0 * H); P.lineTo(x + d * .23 * H, y - 1.03 * H); P.closePath(); E(x + d * .265 * H, y - 1.0 * H, .045 * H, .045 * H); }
  // a paper gap all round, so the fan stands clear of the one behind
  g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = Math.max(4, 10 * s); g.lineJoin = 'round'; g.stroke(P); g.fill(P); g.restore();
  g.fill(P);
  // the quilting of the parka, knocked out of the ink
  g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = Math.max(1.5, 4 * s); g.lineCap = 'round';
  for (const q of [.66, .55, .45]) { g.beginPath(); g.moveTo(x - .17 * H * w, y - q * H); g.quadraticCurveTo(x, y - (q - .025) * H, x + .17 * H * w, y - q * H); g.stroke(); }
  g.beginPath(); g.moveTo(x, y - .78 * H); g.lineTo(x, y - .34 * H); g.stroke(); g.restore();
  return { top: y - 1.01 * H, H, P };
}

export function setup(k) { return {}; }

/* The print: each ink as halftone dots at its own angle, a little off register, with the unevenness of a riso drum. */
const PRINT = `
float screen(vec2 p, float a, float ang, float cell){
  float c=cos(ang), s=sin(ang); vec2 q=vec2(c*p.x-s*p.y, s*p.x+c*p.y)/cell; vec2 f=fract(q)-.5; float r=sqrt(a)*.74;
  float dd=smoothstep(r+.09, r-.09, length(f)); return mix(dd, 1., smoothstep(.86,.97,a))*step(.015,a); }
float ink(sampler2D L, vec2 p, vec2 off, float ang){
  float a=at(L,p+off).a; float d=screen(p+off,a,ang,6.5);
  d*=.84+.16*n(p*.3+off*7.); d*=1.-.7*step(.975,h(floor(p/1.6)+off)); d*=1.-.25*smoothstep(.55,.8,fb(p*.008+off));
  return clamp(d,0.,1.); }
vec4 pixel(vec2 p){
  vec3 c=paper*(.95+.05*fb(p*.02))*(1.-.04*n(p*.6));
  float b=ink(blue,p,vec2(0.),.26), y=ink(yel,p,vec2(3.5,-2.5),0.), g=ink(grn,p,vec2(-2.5,3.),.79);
  c*=mix(vec3(1.),blueC,b); c*=mix(vec3(1.),yelC,y); c*=mix(vec3(1.),grnC,g);
  return vec4(c,1.);
}`;

export function draw(k, t, s) {
  const blue = k.layer('blue'), yel = k.layer('yel'), grn = k.layer('grn');
  poster(k, t, { blue, yel, grn, fan, place, HOR, HMAN });
  const view = k.pass(PRINT, { blue, yel, grn, paper: '#f3ecdc', blueC: '#3255a4', yelC: '#ffd21f', grnC: '#2f6e50' }, { to: 'print' });
  k.finish([view], { print: 0, paper: .25, grain: .02, vignette: .12, glow: 0 });
}
