/* Draws the First String Sports logos with the hyper kit: the same browser, kit.js, paint.js and finish() as the films.
   Each logo is a world file (a.js … f.js) drawn as a one-frame film, then cut to a 1080 x 1080 square from y 420.
     node brand/first-string-sports/render.mjs [a b …]      → brand/first-string-sports/out/<letter>.png */
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { join, resolve } from 'node:path';

const HERE = import.meta.dirname, REPO = resolve(HERE, '../..'), OUT = join(HERE, 'out');
const F = (n) => join(REPO, 'fonts', n);
const fonts = {
  bebas: '/usr/share/fonts/opentype/bebas-neue/BebasNeue-Bold.otf', inter: '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf',
  caption: '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf', plain: '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf',
  graduate: F('Graduate.ttf'), alfa: F('AlfaSlabOne.ttf'), monoton: F('Monoton.ttf'), bungee: F('Bungee.ttf'), ultra: F('Ultra.ttf'),
  black: '/usr/share/fonts/opentype/inter/Inter-Black.otf', blackit: '/usr/share/fonts/opentype/inter/Inter-BlackItalic.otf',
  dela: F('DelaGothicOne.ttf'), caveat: F('CaveatBrush.ttf'), shrikhand: F('Shrikhand.ttf'), abril: F('AbrilFatface.ttf'),
};
const colors = { background: '#0A1020', panel: '#141D33', line: '#2A3652', quiet: '#465474', muted: '#A3B0CA', ink: '#FFFFFF', accent: '#F26A2E', second: '#3D8BFF' };
/* Colourways for G–L, which read k.color. `on` is for words and marks that sit on the accent. */
const WAYS = {
  orange:  { hi: '#ff7d3e', accent: '#f26a2e', lo: '#d9471a', shade: '#a63c14', on: '#ffffff', base: '#0d1a38', baseHi: '#1d3062', dark: '#060b18', bgLit: '#1b2647', bgDark: '#070b16', ink: '#ffffff', inkLo: '#d3dbee' },
  forest:  { hi: '#ffd76e', accent: '#f0b429', lo: '#c98b10', shade: '#7a520a', on: '#0b2a1f', base: '#0f3b2c', baseHi: '#1c5c44', dark: '#03120c', bgLit: '#163e2f', bgDark: '#030e09', ink: '#fbf5e4', inkLo: '#e4d9bd' },
  crimson: { hi: '#ff4a5b', accent: '#d21f36', lo: '#a01222', shade: '#650812', on: '#ffffff', base: '#17171a', baseHi: '#2c2c31', dark: '#050506', bgLit: '#2b2c30', bgDark: '#070708', ink: '#ffffff', inkLo: '#cdd1d8' },
  volt:    { hi: '#e6ff7d', accent: '#c4f22e', lo: '#8fba10', shade: '#4f6a06', on: '#0f1620', base: '#151c28', baseHi: '#263142', dark: '#05070b', bgLit: '#1f2734', bgDark: '#06080c', ink: '#ffffff', inkLo: '#cfd6e2' },
  purple:  { hi: '#4fe3cf', accent: '#16b8a3', lo: '#0c8a7a', shade: '#06574d', on: '#ffffff', base: '#2a1459', baseHi: '#3f227f', dark: '#0d0620', bgLit: '#2a1a52', bgDark: '#0a0518', ink: '#ffffff', inkLo: '#dcd3f0' },
};
let args = process.argv.slice(2), way = 'orange';
if (args[0] === '--way') { way = args[1]; args = args.slice(2); if (!WAYS[way]) throw new Error(`no colourway ${way}. There are: ${Object.keys(WAYS).join(', ')}`); }
const which = args.length ? args : ['a', 'b', 'c', 'd', 'e', 'f'];
const OUTW = way === 'orange' ? OUT : join(OUT, way);
Object.assign(colors, WAYS[way], { background: WAYS[way].bgDark });
mkdirSync(OUTW, { recursive: true });

const stage = spawn('node', [join(REPO, 'hyper/stage.mjs')], { stdio: ['pipe', 'pipe', 'inherit'] });
const lines = createInterface({ input: stage.stdout })[Symbol.asyncIterator]();
const ask = async (job) => { stage.stdin.write(JSON.stringify(job) + '\n'); const a = JSON.parse((await lines.next()).value); if (!a.ok) throw new Error(a.error); return a; };

for (const id of which) {
  const data = { shots: [{ name: 'logo', start: 0, end: 2 }], duration: 2, cues: {}, rows: [], stats: {}, colors, caption: { ink: '#fff', lit: '#fff', edge: '#000' },
    safe: [0, 0, 1080, 1920], sponsor: null, end_card: null, world: `${id}.js`, fonts: Object.fromEntries(Object.keys(fonts).map((r) => [r, 1])) };
  await ask({ op: 'open', film: HERE, kit: join(REPO, 'videos/sports/_house-hyper'), fonts, data, scale: 2 });
  const full = join(OUTW, `${id}-full.png`), sq = join(OUTW, `${id}.png`);
  await ask({ op: 'frame', t: 1, scale: 2, captions: false, path: full });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', full, '-vf', 'crop=2160:2160:0:840', sq]);
  console.log(sq);
}
stage.stdin.end();
