/* The whole picture, as a function of time: draw(t). Painted as a screen print: flat inks, stippled shading, one light. */
(() => {
const W = 1080, H = 1920, D = window.DATA, S = k => D.stats[k].value;
const WINS = S('wolves_2027_wins'), LOSSES = S('wolves_2027_losses'), GAMES = S('wolves_2027_games'), PCT = S('wolves_2027_win_pct'),
      PACE = S('wolves_2027_win_pace'), SEASON = S('nba_season_games'), AE = S('edwards_2027_games');
const said = (w, n = 0) => D.words.filter(x => x[0].toLowerCase().startsWith(w.toLowerCase()))[n][1];
const T = { insane: said('insane'), been: said("They've"), without: said('without'), major: said('majority'), minn: said('Minnesota'),
            num: D.words[D.words.findIndex(x => x[0] === 'Minnesota') + 2][1], pct: said(PCT + '%'), and: said('And', 1), keep: said('keep'), pace: said(String(PACE)), wins: said('wins.') };
const INK = '#f6ecd6', NIGHT = '#071a30';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const p = (t, a, d) => cl((t - a) / d);
const out = x => 1 - Math.pow(1 - x, 4), inn = x => x * x * x, io = x => x < .5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2, soft = x => x * x * (3 - 2 * x);
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

/* ---------- things that are painted once ---------- */
function pine(g, r, x, y, h, col, snow) {                // x, y: the foot. snow: colour of the lit side, or null
  const n = Math.max(7, Math.round(h / 24)), w = h * (.17 + r() * .05), L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, yy = y - h + k * h * .93, ww = w * Math.pow(k, .82) * (.82 + r() * .36);
    L.push([x - ww, yy + ww * .34 + r() * 3], [x - ww * .42, yy + ww * .12]); R.push([x + ww * (.85 + r() * .3), yy + ww * .34 + r() * 3], [x + ww * .42, yy + ww * .12]);
  }
  g.fillStyle = col; g.beginPath(); g.moveTo(x, y - h - h * .03); L.forEach(q => g.lineTo(...q)); g.lineTo(x - h * .012, y - h * .05); g.lineTo(x - h * .012, y + 6); g.lineTo(x + h * .012, y + 6); g.lineTo(x + h * .012, y - h * .05); R.reverse().forEach(q => g.lineTo(...q)); g.fill();
  if (snow) { g.fillStyle = snow; R.reverse(); for (let i = 2; i < R.length - 1; i += 2) { const [a, b] = R[i], [c, d] = R[i - 1]; if (r() < .2) continue;
    g.beginPath(); g.moveTo(c, d - 1); g.quadraticCurveTo((a + c) / 2 + 2, (b + d) / 2 - h * .014, a, b); g.quadraticCurveTo((a + c) / 2, (b + d) / 2 + h * .004, c, d + h * .006); g.fill(); } }
}
const inks = {}; const ink = c => inks[c] ||= c.match(/[\d.]+/g).map(Number);
function stipple(c, r, amount, ramp) {                   // shading by dots: ramp(x, y) gives [chance, colour]
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data, w = c.width, h = c.height;
  for (let i = 0; i < amount; i++) { const x = r() * w | 0, y = r() * h | 0, [k, col] = ramp(x, y), big = r() < .45 ? 2 : 1; if (r() >= k) continue; const [R, G, B, A] = ink(col);
    for (let yy = y; yy < Math.min(h, y + big); yy++) for (let xx = x; xx < Math.min(w, x + big); xx++) { const o = (yy * w + xx) * 4; if (d[o + 3] < 200) continue; d[o] += (R - d[o]) * A; d[o + 1] += (G - d[o + 1]) * A; d[o + 2] += (B - d[o + 2]) * A; } }
  g.putImageData(im, 0, 0);
}
function mist(c, y0, y1, col, a = 1) { const g = c.getContext('2d'), q = g.createLinearGradient(0, y0, 0, y1), [r, gg, b] = rgb(col); q.addColorStop(0, `rgba(${r},${gg},${b},0)`); q.addColorStop(1, `rgba(${r},${gg},${b},${a})`); g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; }
const hill = (x, s, a) => Math.sin(x * .0021 + s) * a + Math.sin(x * .0057 + s * 2.3) * a * .42 + Math.sin(x * .0133 + s * 4.1) * a * .12;
const LW = 4600;                                         // every land layer is this wide; the ridge is at the left, the lake at the right
function forest(seed, base, amp, hmin, hmax, gap, col, snow, fog, fogH) {
  const c = canvas(LW, 900), g = c.getContext('2d'), r = rng(seed), y = x => base + hill(x, seed, amp);
  for (let x = -40; x < LW + 40; x += gap * (.45 + r())) { const clump = .65 + .35 * Math.sin(x * .006 + seed) + .2 * Math.sin(x * .019 + seed * 3); pine(g, r, x, y(x) + 8, mix(hmin, hmax, cl(clump * (.5 + r() * .6))), col, snow); }
  g.fillStyle = col; g.beginPath(); g.moveTo(0, 900); for (let x = 0; x <= LW; x += 20) g.lineTo(x, y(x)); g.lineTo(LW, 900); g.fill();
  if (fog) mist(c, base - fogH, base + 60, fog, .95);
  return c;
}
const far = canvas(LW, 900); { const g = far.getContext('2d'), r = rng(5);
  for (const [s, a, b, col] of [[1.2, 90, 330, '#2b6f86'], [3.9, 70, 420, '#225d76']]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, 900); for (let x = 0; x <= LW; x += 12) g.lineTo(x, b + hill(x, s, a) - Math.abs(Math.sin(x * .19) * 5)); g.lineTo(LW, 900); g.fill(); }
  mist(far, 300, 620, '#5fa3a6', .9); stipple(far, r, 90000, (x, y) => [cl((y - 260) / 420), 'rgba(160,214,205,.35)']); }
const back = forest(11, 420, 26, 70, 190, 17, '#17495f', null, '#3f8791', 110);
const midd = forest(23, 440, 30, 130, 330, 34, '#0e3048', 'rgba(140,196,206,.30)', '#1d566b', 70);

/* the snowy ridge the pack stands on */
const RW = 1900, ridgeY = x => 250 - 95 * Math.exp(-(((x - 800) / 420) ** 2)) + hill(x, 2.2, 12) + cl((x - 1150) / 700) * 210;
const ridge = canvas(RW, 1200); { const g = ridge.getContext('2d'), r = rng(8), q = g.createLinearGradient(0, 130, 0, 900);
  q.addColorStop(0, '#d9e6e2'); q.addColorStop(.10, '#9cc3cb'); q.addColorStop(.30, '#4f88a0'); q.addColorStop(.62, '#1c4a68'); q.addColorStop(1, '#0b2640');
  const path = (o = 0) => { g.beginPath(); g.moveTo(0, 1200); for (let x = 0; x <= RW; x += 8) g.lineTo(x, ridgeY(x) + o); g.lineTo(RW, 1200); g.closePath(); };
  path(); g.fillStyle = q; g.fill(); g.save(); path(); g.clip();
  for (let i = 0; i < 26; i++) { const x = r() * RW, y = 330 + r() * 620, w = 160 + r() * 420, a = .05 + r() * .13; g.fillStyle = r() < .5 ? `rgba(8,34,62,${a})` : `rgba(205,232,230,${a * .8})`; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * .4, y - 46 * r() - 12, x + w * .3, y - 40 * r(), x + w, y + 20); g.bezierCurveTo(x + w * .3, y + 16, x - w * .4, y + 22, x - w, y); g.fill(); }
  g.lineWidth = 9; g.strokeStyle = '#ffe3b5'; g.beginPath(); for (let x = 360; x <= 1240; x += 8) g[x === 360 ? 'moveTo' : 'lineTo'](x, ridgeY(x) + 2); g.stroke(); g.restore();
  stipple(ridge, r, 260000, (x, y) => { const d = y - ridgeY(x); return d < 190 ? [cl(1 - d / 190) * .55, 'rgba(255,240,208,.55)'] : [cl((d - 150) / 500) * .6, 'rgba(6,26,50,.42)']; }); }

/* wolves */
const wolfPath = {}; for (const k in D.wolves) wolfPath[k] = new Path2D(D.wolves[k].d);
function wolfSprite(id, h, mirror) {                     // dark, with the moon behind: a warm edge and a few hairs of light
  const w = D.wolves[id], k = h / w.h, c = canvas(Math.ceil(w.w * k) + 20, Math.ceil(h) + 20), g = c.getContext('2d');
  const lay = (dx, dy) => { g.setTransform(1, 0, 0, 1, 0, 0); if (mirror) { g.translate(c.width, 0); g.scale(-1, 1); } g.translate(10 + dx, 10 + dy); g.scale(k, k); if (w.flip) { g.translate(0, w.h); g.scale(.1, -.1); } };
  lay(0, 0); g.fillStyle = '#ffd79a'; g.fill(wolfPath[id]);
  const o = canvas(c.width, c.height), gg = o.getContext('2d'); gg.drawImage(c, 0, 0); gg.globalCompositeOperation = 'source-in'; gg.fillStyle = '#0a2036'; gg.fillRect(0, 0, o.width, o.height);
  const cut = canvas(c.width, c.height), cg = cut.getContext('2d'); cg.drawImage(o, 0, 0); cg.globalCompositeOperation = 'destination-in'; cg.drawImage(o, 0, Math.max(1.9, h * .0145)); // the body, 4 px lower: leaves the light on its back
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cut, 0, 0); c.foot = c.height - 10; c.dark = o;
  const sh = canvas(c.width + 60, c.height + 60), sg = sh.getContext('2d'); sg.filter = `blur(${Math.max(2, h * .022)}px)`; sg.drawImage(o, 30, 30); sg.filter = 'none'; sg.globalCompositeOperation = 'destination-in'; const fd = sg.createLinearGradient(0, 30 + c.height * .18, 0, 30 + c.height); fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(.5, 'rgba(0,0,0,.45)'); fd.addColorStop(1, '#000'); sg.fillStyle = fd; sg.fillRect(0, 0, sh.width, sh.height); c.shade = sh; return c;
}
const PACK = [['8621c5e8', 168, false, 395], ['c25c97a5', 196, false, 590], ['9f3d85eb', 176, false, 1015], ['8cad2b22', 186, true, 1200]].map(([id, h, m, x]) => ({ s: wolfSprite(id, h, m), x }));
const LEAD = { s: wolfSprite('5e56c4e5', 292, false), x: 800 };
const bits = (() => { const { s } = LEAD, d = s.getContext('2d').getImageData(0, 0, s.width, s.height).data, r = rng(77), a = []; for (let y = 0; y < s.height; y += 4) for (let x = 0; x < s.width; x += 4) if (d[(y * s.width + x) * 4 + 3] > 120) a.push([x, y, r(), r(), r()]); return a; })();

/* a basketball for a moon */
const MR = 372, moon = canvas(MR * 2 + 20, MR * 2 + 20); { const g = moon.getContext('2d'), r = rng(3), c = MR + 10;
  g.save(); g.beginPath(); g.arc(c, c, MR, 0, 7); g.clip(); let q = g.createRadialGradient(c - 90, c - 130, 30, c, c, MR * 1.12); q.addColorStop(0, '#ffdc9c'); q.addColorStop(.42, '#f7b25c'); q.addColorStop(.8, '#e98a3a'); q.addColorStop(1, '#cf6a2a'); g.fillStyle = q; g.fillRect(0, 0, 999, 999);
  for (let i = 0; i < 15; i++) { const a = r() * 7, d = Math.sqrt(r()) * MR * .9, s = 18 + r() * 62; g.fillStyle = `rgba(190,84,30,${.07 + r() * .1})`; g.beginPath(); g.ellipse(c + Math.cos(a) * d, c + Math.sin(a) * d, s, s * .8, a, 0, 7); g.fill(); }
  g.translate(c, c); g.rotate(-.38); g.strokeStyle = '#7c3417'; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-MR, 0); g.quadraticCurveTo(0, 46, MR, 0); g.stroke(); g.beginPath(); g.moveTo(0, -MR); g.quadraticCurveTo(46, 0, 0, MR); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * MR * 1.08, 0, MR * .62, MR * .86, 0, 0, 7); g.stroke(); } g.restore();
  stipple(moon, r, 150000, (x, y) => { const d = Math.hypot(x - c + 80, y - c + 120) / MR; return d > .8 ? [cl(d - .7) * .8, 'rgba(140,56,24,.5)'] : [cl(.8 - d) * .5, 'rgba(255,244,205,.6)']; }); }

/* near pines, out of focus, that pass the lens */
const near = [[61, 1150], [62, 980], [63, 1250]].map(([s, h]) => { const c = canvas(640, 1500), g = c.getContext('2d'); g.filter = 'blur(5px)'; pine(g, rng(s), 320, 1480, h, '#051423', 'rgba(96,150,170,.28)'); return c; });

/* the near shore of the lake, with the pack small on it */
const shore = canvas(1500, 620); { const g = shore.getContext('2d'), r = rng(14), y = x => 150 + hill(x, 5, 16) - 46 * Math.exp(-(((x - 560) / 330) ** 2)), q = g.createLinearGradient(0, 90, 0, 560);
  q.addColorStop(0, '#8fc0bf'); q.addColorStop(.14, '#3f7d90'); q.addColorStop(.45, '#14405c'); q.addColorStop(1, '#081f36'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 620); for (let x = 0; x <= 1500; x += 10) g.lineTo(x, y(x)); g.lineTo(1500, 620); g.fill();
  stipple(shore, r, 90000, (x, yy) => { const d = yy - y(x); return d < 60 ? [cl(1 - d / 60) * .6, 'rgba(206,255,214,.55)'] : [.3, 'rgba(6,26,50,.4)']; });
  for (const [id, h, m, x] of [['8621c5e8', 74, false, 360], ['c25c97a5', 88, false, 478], ['9f3d85eb', 78, true, 668], ['8cad2b22', 82, true, 775]]) { const s = wolfSprite(id, h, m); g.drawImage(s, x - s.width / 2, y(x) - s.foot + 5); }
  for (const [x, h, s] of [[60, 330, 1], [150, 230, 2], [990, 260, 3], [1080, 380, 4], [1190, 300, 5]]) pine(g, rng(s + 90), x, y(x) + 30, h * .5, '#06182a', 'rgba(150,230,190,.28)'); }

/* ---------- the sky, the lake and the print, on the graphics side ---------- */
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform float t, cx, hy, lake, wild, flash, moonGlow, mr; uniform vec2 mp; uniform sampler2D back, front, ray, air;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fb(vec2 p){ return n(p)*.55 + n(p*2.03)*.28 + n(p*4.1)*.17; }
vec3 ramp(float k){ vec3 a=vec3(.014,.066,.170), b=vec3(.018,.165,.320), c=vec3(.050,.360,.470), d=vec3(.380,.640,.610), e=vec3(.930,.760,.560);
  return k<.42?mix(a,b,k/.42):k<.74?mix(b,c,(k-.42)/.32):k<.93?mix(c,d,(k-.74)/.19):mix(d,e,(k-.93)/.07); }
vec3 sky(vec2 p){
  float k = clamp(p.y/hy,0.,1.); vec3 c = ramp(mix(k, k*.86, lake));
  vec2 g = floor((p+vec2(cx*.06,0.))/7.); float s = step(.9965,h(g)); vec2 q = fract((p+vec2(cx*.06,0.))/7.)-.5; c += s*(1.-k)*(1.-k)*smoothstep(.32,.1,length(q))*(.55+.45*sin(t*2.+h(g+3.)*40.))*vec3(1.,.95,.82);
  float m = length(p-mp); c += moonGlow*(vec3(1.,.50,.16)*.46*exp(-max(m-mr,0.)/(mr*.24)) + vec3(.55,.42,.22)*.12*exp(-max(m-mr,0.)/(mr*1.0)));
  /* a loose curtain, for mood: no data in it */
  for(int i=0;i<2;i++){ float fi=float(i), x=(p.x+cx*.12)/1080.; float y0 = 560.+fi*170.+150.*sin(x*3.1+fi*2.+t*.22)+60.*sin(x*7.3-t*.31+fi); float d=(y0-p.y)/ (330.+fi*90.);
    float b = d>0.?exp(-d*2.4)*smoothstep(0.,.07,d):0.; b *= .45+.75*n(vec2(x*46.+fi*9.+sin(p.y*.006)*.8, t*.7)); c += wild*b*mix(vec3(.36,.95,.42),vec3(.16,.62,.62),clamp(d*.9,0.,1.))*.85; }
  /* the games: one light each. texture: r = win, g = loss, b = height */
  float sway = 13.*sin(p.y*.0052+t*.5)+5.*sin(p.y*.013-t*.8); float u=(p.x+sway*(1.-k)*1.25)/1080.; vec4 r=texture(ray,vec2(clamp(u,0.,1.),.5));
  float base = hy-318.-22.*sin(u*5.4+.6+t*.16)-12.*sin(u*12.-t*.3), len=max(r.b,.001)*760., d=clamp((base-p.y)/len,-1.,40.); float foot=smoothstep(-.012,.02,d);
  float body = foot*(exp(-d*1.9)*.95+.10)*smoothstep(1.08,.55,d)*(.80+.34*n(vec2(u*60.,p.y*.004-t*.9))); float rim = exp(-abs(d-.012)*42.);
  vec3 win = mix(vec3(.50,.96,.36),vec3(.12,.64,.60),smoothstep(.05,.75,d)); win=mix(win,vec3(.30,.36,.72),smoothstep(.6,1.05,d)*.7);
  c += r.r*(body*win*1.10+rim*vec3(.86,1.,.62)*.55*foot); c = mix(c, vec3(.50,.60,.68), min(1.,r.g*(body*.85+rim*.5*foot)));
  c += r.a*vec3(.20,.62,.34)*exp(-abs(p.y-base+60.)/300.)*.40; 
  return c; }
void main(){ vec2 p=vec2(v.x,1.-v.y)*vec2(1080.,1920.); vec3 c;
  if(lake>.5 && p.y>hy){ float d=p.y-hy; float w=(n(vec2(p.x*.012,d*.16+t*.9))-.5)*(6.+d*.16)+(n(vec2(p.x*.05,d*.5-t*1.4))-.5)*(2.+d*.05);
    vec2 q=vec2(p.x+w, hy-d*2.7-abs(w)*1.6); c=sky(vec2(q.x,max(q.y,0.)))*vec3(.50,.62,.68)+vec3(.004,.018,.034); float gl=smoothstep(.80,.93,n(vec2(p.x*.010+3.,d*.22-t*.6))); c+=gl*vec3(.12,.22,.20)*exp(-d/190.);
    vec2 m=vec2((p.x+w*1.5)/1080.,1.-(hy-d*1.5-9.)/1920.); vec4 b=texture(back,m), f=texture(front,m); float keep=exp(-d/210.); c=mix(c,b.rgb*.92,b.a*keep); c=mix(c,f.rgb*mix(vec3(.16,.30,.38),vec3(.44,.60,.68),keep),f.a*.96); float way=exp(-abs(p.x-mp.x)/(34.+d*.42)); c+=vec3(1.,.56,.22)*way*smoothstep(.50,.74,n(vec2(p.x*.018+9.,d*.30-t*.9)))*.62*exp(-d/260.); } else c=sky(p);
  vec4 b=texture(back,v), f=texture(front,v), a=texture(air,v);
  c=c*(1.-b.a)+b.rgb; c=c*(1.-f.a)+f.rgb; c=c*(1.-a.a)+a.rgb; c+=flash*vec3(.10,.22,.10);
  /* the print: a few inks, with the steps between them broken up by dots, on slightly uneven paper */
  float g=h(floor(p)+floor(t*12.)*.37), s=h(floor(p*.62)+7.3); float N=15.; vec3 q=floor(c*N+mix(g,s,.72))/N; c=mix(c,q,.62);
  c*=.965+.07*fb(p*.011); c+= (g-.5)*.022; vec2 e=(v-.5)*vec2(1.,.9); c*=1.-.42*smoothstep(.34,.78,length(e));
  o=vec4(pow(max(c,0.),vec3(.95)),1.); }`;
const VS = `#version 300 es
in vec2 a; out vec2 v; void main(){ v=a*.5+.5; gl_Position=vec4(a,0,1); }`;
const view = document.getElementById('view'), gl = view.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
const prog = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(prog, q); }
gl.linkProgram(prog); gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
const U = k => gl.getUniformLocation(prog, k), tex = {}; ['back', 'front', 'ray', 'air'].forEach((k, i) => { tex[k] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[k]); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.uniform1i(U(k), i); });
const put = (i, c) => { gl.activeTexture(gl.TEXTURE0 + i); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
const cb = canvas(W, H), cf = canvas(W, H), ca = canvas(W, H), B = cb.getContext('2d'), F = cf.getContext('2d'), A = ca.getContext('2d');

/* ---------- type that lives in the scene ---------- */
function type(g, s, x, y, size, { col = INK, align = 'center', font = 'Dela', a = 1, weight = '', sc = 1, track = 0 } = {}) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(sc, sc); g.font = `${weight} ${size}px ${font}`; g.letterSpacing = track + 'px'; g.textAlign = align; g.fillStyle = col; g.fillText(s, 0, 0); g.restore(); }
function fit(g, s, w, font = 'Dela') { g.font = `100px ${font}`; g.letterSpacing = '0px'; const m = g.measureText(s); return { size: 100 * w / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft), cap: m.actualBoundingBoxAscent / 100 }; }

/* ---------- one frame ---------- */
const PAN = [T.minn - .6, .8], LAKE = 2500;
function draw(t) {
  const pan = io(p(t, ...PAN)), v = (io(p(t + .02, ...PAN)) - io(p(t - .02, ...PAN))) * LAKE / .04 / 30;    // px a frame
  const push = io(p(t, T.been - .35, 1.2)), back2 = io(p(t, T.and - .1, 2.4)), titleOut = inn(p(t, 2.02, .4));
  const z = (1 + .035 * t / 2) * mix(1, 1.3, push), cam = pan * LAKE, atLake = pan > .5 ? 1 : 0;
  const hy = mix(1230, mix(1118, 1150, back2), atLake);
  for (const g of [B, F, A]) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); }
  const FX = 540, FY = 1080, zoom = (g, k) => { const q = 1 + (z - 1) * k; g.setTransform(q, 0, 0, q, FX - FX * q, FY - FY * q); };

  /* moon and title: behind the trees */
  const mx = 540 - cam * .55, my = 905 - 22 * soft(p(t, 0, 4)) + 62 * push; zoom(B, .42); const mq = B.getTransform(), mpx = mq.a * mx + mq.e, mpy = mq.d * my + mq.f;
  if (mx > -600) { B.save(); B.translate(mx, my); B.rotate(t * .035); B.drawImage(moon, -MR - 10, -MR - 10); B.restore(); }
  const mk = .40, lmx = 790 + (1 - pan) * 900, lmy = hy - 118 - 34 * soft(p(t, PAN[0], 7)); if (atLake) { B.setTransform(1, 0, 0, 1, 0, 0); B.save(); B.translate(lmx, lmy); B.rotate(t * .035); B.scale(mk, mk); B.drawImage(moon, -MR - 10, -MR - 10); B.restore(); }
  B.setTransform(1, 0, 0, 1, 0, 0);
  if (titleOut < 1) { const lines = [['BEST WOLVES', 0], ['TEAM EVER?', 1]], lift = -720 * titleOut, s = mix(1.05, 1, out(p(t, 0, .8))); let y = 190;
    for (const [s0, i] of lines) { const f = fit(B, s0, 840), up = lift * (1 + i * .12); y += f.size * f.cap; B.save(); B.translate(540, y + up); B.scale(s, s); B.font = `${f.size}px Dela`; B.textAlign = 'center'; B.fillStyle = INK; B.fillText(s0, 0, 0); B.restore(); y += 34; } }

  /* the land, far to near */
  const layer = (g, c, par, y, off = 0, k = 1) => { const n = Math.abs(v * par) > 14 ? 7 : 1; zoom(g, k); for (let i = 0; i < n; i++) { g.globalAlpha = n === 1 ? 1 : 1 / (i + 1); g.drawImage(c, -off - (cam + v * (i / n - .5)) * par - 180, y); } g.globalAlpha = 1; };
  const sink = atLake ? 1 : 0;
  layer(F, far, .22, mix(720, hy - 395, sink), 0, .5); layer(F, back, .34, mix(760, hy - 448, sink), 0, .6);
  if (!atLake || pan < .98) layer(F, midd, .62, 800 + pan * 300, 0, .8);
  if (atLake) { F.setTransform(1, 0, 0, 1, 0, 0); F.globalCompositeOperation = 'destination-out'; const q = F.createLinearGradient(0, hy - 1, 0, hy + 1); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, '#000'); F.fillStyle = q; F.fillRect(0, hy - 1, W, H); F.globalCompositeOperation = 'source-over'; }

  /* the ridge and the pack */
  const rx = -260 - cam * 1, ry = 1010; if (rx > -RW - 200) { zoom(F, 1); const gone = p(t, T.without - .05, 1.2);
    const shadow = (w, a) => { const c = w.s; F.save(); F.globalAlpha = a; F.translate(rx + w.x, ry + ridgeY(w.x) + 10); F.transform(1, 0, -(w.x - 800) * .0016 - .12, -1.25, 0, 0); F.drawImage(c.shade, -c.width / 2 - 30, -c.foot - 30); F.restore(); };
    F.drawImage(ridge, rx, ry);
    for (const w of PACK) shadow(w, .62); if (gone < 1) shadow(LEAD, .72 * (1 - gone));
    if (gone > 0) { F.fillStyle = `rgba(9,40,68,${.72 * soft(gone)})`; for (let i = 0; i < 17; i++) { const k = i / 16, x = rx + 800 + 250 * k * k + (i % 2 ? 13 : -13) * (1 + k), y = ry + ridgeY(800) + 22 + 390 * Math.pow(k, 1.25), s = 5 + 11 * k; F.beginPath(); F.ellipse(x, y, s, s * .62, 0, 0, 7); F.fill(); for (let j = -1; j <= 1; j++) { F.beginPath(); F.ellipse(x + j * s * .72, y - s * .95 + Math.abs(j) * s * .22, s * .3, s * .28, 0, 0, 7); F.fill(); } } }
    PACK.forEach((w, i) => F.drawImage(w.s, rx + w.x - w.s.width / 2, ry + ridgeY(w.x) - w.s.foot + 8 + Math.sin(t * 1.7 + i * 2) * .8));
    const lx = rx + LEAD.x - LEAD.s.width / 2, ly = ry + ridgeY(LEAD.x) - LEAD.s.foot + 8;
    if (gone <= 0) F.drawImage(LEAD.s, lx, ly); else if (gone < 1) for (const [x, y, a, b, c] of bits) { const st = .55 * (1 - x / LEAD.s.width) * .6 + y / LEAD.s.height * .25 + a * .15, k = cl((gone - st) / .42); if (k >= 1) continue; const e = k * k; F.fillStyle = k < .06 ? '#0a2036' : `rgba(${mix(10, 235, cl(k * 3)) | 0},${mix(32, 240, cl(k * 3)) | 0},${mix(54, 235, cl(k * 3)) | 0},${1 - e})`; const s = 4.6 * (1 - k * .55); F.fillRect(lx + x + e * (180 + 260 * b), ly + y - e * (60 + 170 * c) + Math.sin(k * 6 + b * 9) * 14 * k, s, s); } }

  /* the lake's shore, on this side */
  if (pan > 0) { F.setTransform(1, 0, 0, 1, 0, 0); const n = Math.abs(v) > 14 ? 7 : 1, y = mix(1268, 1290, back2); for (let i = 0; i < n; i++) { F.globalAlpha = 1 / (i + 1); F.drawImage(shore, -60 + (LAKE - cam - v * (i / n - .5)) * 1.0, y); } F.globalAlpha = 1; }

  /* what is said about it */
  const inAE = p(t, T.major - .12, .4), outAE = inn(p(t, PAN[0] + .02, .4));
  if (inAE > 0 && outAE < 1) { const x = -cam * .9, f = fit(B, 'NO EDWARDS', 840); B.setTransform(1, 0, 0, 1, 0, 0); B.save(); B.beginPath(); B.rect(-9999, 170, 99999, f.size * f.cap + 24); B.clip(); type(B, 'NO EDWARDS', 540 + x, 182 + f.size * f.cap + (1 - out(inAE)) * 170, f.size); B.restore();
    type(B, `He's played ${AE} of ${GAMES} games`, 540 + x, 182 + f.size * f.cap + 72, 46, { font: 'InterS', a: out(p(t, T.major + .2, .4)) }); }

  /* the games, as lights */
  const row = new Float32Array(W * 4); let glow = 0, shown = WINS;
  if (atLake) { const grow = p(t, T.keep - .15, T.pace - T.keep + .1), g2 = back2; shown = WINS + Math.round((PACE - WINS) * soft(grow));
    const x0 = mix(116, 14, g2), pitch0 = 848 / GAMES, pitch1 = 1052 / SEASON, pitch = mix(pitch0, pitch1, g2), half = pitch * mix(.31, .36, g2);
    const one = (i, b, win, h) => { if (b <= 0) return; const c = x0 + (i + .5) * pitch; for (let x = Math.max(0, Math.floor(c - half * 2.4)); x < Math.min(W, c + half * 2.4); x++) { const e = Math.abs(x + .5 - c) / half, f = e < 1 ? 1 - .25 * e * e : .75 * Math.exp(-(e - 1) * 4.2), k = x * 4; row[k + (win ? 0 : 1)] = Math.max(row[k + (win ? 0 : 1)], b * f); row[k + 2] = Math.max(row[k + 2], h * Math.min(1, f + .5)); } };
    const r = rng(40), ht = Array.from({ length: SEASON }, () => .80 + r() * .34);
    const wi = T.minn + .12, li = T.num + .16;
    for (let i = 0; i < SEASON; i++) { const at = i < WINS ? wi + i * .04 : T.keep - .1 + (i - WINS) / (PACE - WINS) * (T.pace - T.keep); if (i < PACE) { const k = p(t, at, .4); if (k > 0) { one(i, out(k) * (1 + .9 * Math.exp(-(t - at) * 7)), true, ht[i] * out(k)); glow += out(k); } } }
    for (let j = 0; j < SEASON - PACE; j++) { const from = WINS + j, to = PACE + j, at = j < LOSSES ? li + j * .04 : T.keep + (j - LOSSES) / (SEASON - PACE - LOSSES) * (T.pace - T.keep) * .8, k = out(p(t, at, .4)), pos = j < LOSSES ? mix(from, to, back2) : to; one(pos, k, false, .74 * ht[(j * 7) % SEASON] * k); } }
  const rowB = new Uint8Array(W * 4); for (let x = 0; x < W; x++) { rowB[x * 4] = cl(row[x * 4] * .52) * 255; rowB[x * 4 + 1] = cl(row[x * 4 + 1]) * 255; rowB[x * 4 + 2] = cl(row[x * 4 + 2] / 1.2) * 255; rowB[x * 4 + 3] = cl(glow / PACE) * 255; }
  B.setTransform(1, 0, 0, 1, 0, 0); F.setTransform(1, 0, 0, 1, 0, 0);
  if (atLake) { const wi0 = T.minn + .12, a = out(p(t, T.minn + .12, .4)), b = out(p(t, T.num + .12, .4)), gone = inn(p(t, T.and - .12, .4)), up = -520 * gone, pw = 848 / GAMES, cw = 116 + WINS * pw / 2, cl2 = 116 + (WINS + LOSSES / 2) * pw;
    if (gone < 1) { type(B, String(Math.min(WINS, Math.max(1, Math.floor((t - wi0) / .04) + 1))), cw, 382 + up + (1 - a) * 60, 236, { a: cl(a * 1.6) }); type(B, 'wins', cw, 446 + up, 44, { font: 'InterS', a }); type(B, String(LOSSES), cl2, 382 + up + (1 - b) * 60, 236, { a: cl(b * 1.6), col: '#a9bcc8' }); type(B, 'losses', cl2, 446 + up, 44, { font: 'InterS', a: b, col: '#a9bcc8' }); }
    const c = out(p(t, T.pct - .06, .4)), cg = inn(p(t, T.and - .2, .4)); if (c > 0 && cg < 1) { type(F, `${PCT}% WIN RATE`, 540, 1222, fit(F, `${PCT}% WIN RATE`, 700).size, { a: c * (1 - cg), sc: 1 }); }
    const n = p(t, T.and + .16, .4); if (n > 0) { const w = out(n); type(B, String(shown), 540, 520 + (1 - w) * 90, 430, { a: cl(w * 1.5), sc: 1 }); type(B, t < T.pace - .02 ? `wins, if they keep this up` : `wins, on an ${SEASON}-game pace`, 540, 592, 46, { font: 'InterS', a: out(p(t, T.and + .45, .4)) }); } }

  /* air: snow, and the pines that pass the lens */
  A.setTransform(1, 0, 0, 1, 0, 0); const r = rng(91); for (let i = 0; i < 120; i++) { const d = .3 + r() * r() * 1.5, x0 = r() * 1400, y0 = r() * 2100, sp = 46 + 90 * d, x = ((x0 - cam * d * .7 + t * 22 * d + Math.sin(t * .9 + i) * 16 * d) % 1400 + 1400) % 1400 - 160, y = (y0 + t * sp) % 2100 - 90; A.fillStyle = `rgba(240,246,240,${.16 + .42 * cl(d)})`; A.beginPath(); A.ellipse(x, y, 1.3 + 2.6 * d + Math.abs(v) * .12 * d, 1.3 + 2.6 * d, 0, 0, 7); A.fill(); }
  for (const [i, x, y, k] of [[0, -215, 520, 1], [1, 960, 660, 1], [2, 1500, 160, 1.5], [0, 2380, 60, 1.7]]) { const q = 1.75, xx = x - cam * q * (.85) + (x < 1300 ? (x < 500 ? -1 : 1) * push * 130 : 0), n = Math.abs(v) > 14 ? 8 : 1; if (xx < -1500 || xx > 1500) continue; for (let j = 0; j < n; j++) { A.globalAlpha = n === 1 ? 1 : 1 / (j + 1); A.drawImage(near[i], xx - 160 - v * q * (j / n - .5), y, 640 * k, 1500 * k); } A.globalAlpha = 1; }
  { const q = A.createLinearGradient(0, 1370, 0, 1700); q.addColorStop(0, 'rgba(5,20,36,0)'); q.addColorStop(1, 'rgba(5,20,36,.78)'); A.fillStyle = q; A.fillRect(0, 1370, W, 550); }

  put(0, cb); put(1, cf); put(3, ca); gl.activeTexture(gl.TEXTURE2); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, rowB);
  const wild = p(t, T.insane - .06, .5) * (1 - pan), fl = t > T.pace ? Math.exp(-(t - T.pace) * 5) : 0, f2 = t > T.insane ? Math.exp(-(t - T.insane) * 5) * .7 : 0;
  for (const [k, x] of [['t', t], ['cx', cam], ['hy', hy], ['lake', atLake], ['wild', wild * 1.1], ['flash', fl + f2], ['mr', atLake ? MR * mk : MR * z], ['moonGlow', atLake ? .9 : 1]]) gl.uniform1f(U(k), x); gl.uniform2f(U('mp'), atLake ? lmx : mpx, atLake ? lmy : mpy);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();

  /* captions, and where the numbers come from */
  const cap = document.getElementById('cap'), i = D.rows.findLastIndex(q => q[0][1] <= t + .001), q = D.rows[Math.max(0, i)]; cap.innerHTML = q.map(w => `<span${w[1] <= t + .02 && !(q[q.indexOf(w) + 1]?.[1] <= t + .02) ? ' class="now"' : ''}>${w[0]}</span>`).join(' ');
  const src = document.getElementById('src'), key = t > T.major && t < PAN[0] + .1 ? 'edwards_2027_games' : t > T.and + .2 ? 'wolves_2027_win_pace' : t > T.minn ? 'wolves_2027_wins' : null; src.textContent = key ? `Source: ${D.stats[key].source} · as of ${new Date(D.stats[key].as_of + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}` : '';
}
window.SCENE = { draw, T };
})();
