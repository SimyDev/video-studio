// Stills while designing: node still.mjs out.jpg 0 1.5 3.4 ...   (a contact sheet, each frame 540 wide)
import puppeteer from 'puppeteer-core'; import { execSync } from 'child_process'; import path from 'path'; import http from 'http'; import fs from 'fs';
const [out, ...ts] = process.argv.slice(2), root = import.meta.dirname, chrome = execSync('npx hyperframes browser path', { cwd: root }).toString().trim().split('\n').pop();
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r));
const b = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await b.newPage();
pg.on('console', m => console.log('page:', m.text())); pg.on('pageerror', e => console.log('error:', e.message)); await pg.setViewport({ width: 1080, height: 1920 });
let s0 = Date.now(); await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await pg.waitForFunction('window.READY||document.title.startsWith("ERROR")', { timeout: 120000 }); console.log('setup', Date.now() - s0, 'ms', await pg.title());
const tmp = fs.mkdtempSync('/tmp/claude-1000/s/469867550166/scratchpad/st-'); let i = 0; s0 = Date.now();
for (const t of ts) { await pg.evaluate(t => SCENE.draw(t), +t); await pg.screenshot({ path: `${tmp}/${String(i++).padStart(3, '0')}.png` }); } console.log((Date.now() - s0) / ts.length, 'ms a frame'); await b.close(); srv.close();
const cols = Math.min(+process.env.COLS || 4, ts.length); execSync(`ffmpeg -v error -y -i ${tmp}/%03d.png -vf "scale=${process.env.W || 480}:-1,tile=${cols}x${Math.ceil(ts.length / cols)}:padding=6" -frames:v 1 -q:v 3 ${out}`);
