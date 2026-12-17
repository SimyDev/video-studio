/* Draws films that live in a web page: one browser, no network, every frame on request.

   Python starts it (hyper.py in the film's folder) and sends one JSON object per line. It answers each with one line.

     {"op": "open", "film": "/…/film", "kit": "/…/kit.js's folder", "world": "world.js", "fonts": {role: file}, "data": {…}}
     {"op": "log", "times": [0, 1.5]}                               what is written on screen at those times, without drawing it
     {"op": "frame", "t": 1.5, "scale": 1, "captions": true, "path": "x.png"}   one picture, and what is written on it
     {"op": "small", "times": […], "width": 162}                    tiny pictures without captions, as base64 RGB
     {"op": "record", "from": 0, "to": 2550, "fps": 30, "scale": 1, "wav": "x.wav", "out": "x.mp4", "crf": 16, "preset": "fast"}

   The page is served from memory through the browser's own pipe: there is no server, and a film cannot load anything from
   outside its folder. The browser uses the graphics chip if this user may, and Mesa's software renderer otherwise, which is
   four times as fast here as the one HyperFrames uses. */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { createInterface } from 'node:readline';
import puppeteer from 'puppeteer-core';

const HERE = import.meta.dirname, ORIGIN = 'http://film.invalid/', PAGES = Math.max(1, Number(process.env.HYPER_PAGES) || 4);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.otf': 'font/otf', '.ttc': 'font/collection' };
// Only what the browser and HyperFrames need: none of the bot's settings, and run from outside the repo, so its .env isn't read either.
const env = { PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR ?? tmpdir(), LANG: 'C.UTF-8', HYPERFRAMES_NO_TELEMETRY: '1', DO_NOT_TRACK: '1' };
const PAGE = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000;overflow:hidden}canvas{position:absolute;left:0;top:0;width:100vw;height:100vh}</style></head>
<body data-composition-id="film"><canvas id="view"></canvas><canvas id="over"></canvas><script type="module" src="/kit/boot.js"></script></body></html>`;

const chromePath = () => {
  if (process.env.HYPER_BROWSER) return process.env.HYPER_BROWSER;
  const said = execFileSync(join(HERE, 'node_modules/.bin/hyperframes'), ['browser', 'path'], { env, cwd: tmpdir(), encoding: 'utf8' }).trim().split('\n').pop();
  if (!existsSync(said)) throw new Error('HyperFrames has no browser yet. Run: hyper/node_modules/.bin/hyperframes browser ensure');
  return said;
};

let film = null, profile = null;
const browsers = [], pages = new Map();          // pages: "scale/number" -> a page that is ready to draw

async function browser(n) {
  if (browsers[n]) return browsers[n];
  profile ??= mkdtempSync(join(tmpdir(), 'hyper-'));
  return browsers[n] = await puppeteer.launch({
    executablePath: chromePath.saved ??= chromePath(), pipe: true, env, userDataDir: join(profile, String(n)), protocolTimeout: 600_000,
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--hide-scrollbars', '--force-color-profile=srgb', '--disable-dev-shm-usage'],
  });
}

const inside = (root, path) => { const file = resolve(root, '.' + sep + path); return file.startsWith(resolve(root) + sep) ? file : null; };

async function page(scale, n = 0) {
  const key = `${scale}/${n}`;
  if (pages.has(key)) return pages.get(key);
  const p = await (await browser(n)).newPage(), trouble = [];
  const note = (text) => { if (trouble.length < 6) trouble.push(String(text).slice(0, 900)); };
  p.on('pageerror', (e) => note(e.stack ?? e.message));
  p.on('console', (m) => { if (m.type() === 'error') note(m.text()); });
  await p.setViewport({ width: Math.round(1080 * scale), height: Math.round(1920 * scale) });
  await p.setRequestInterception(true);
  p.on('request', (q) => {
    const url = new URL(q.url()), [, top, ...rest] = decodeURIComponent(url.pathname).split('/'), path = rest.join('/');
    if (url.protocol === 'data:' || url.protocol === 'blob:') return q.continue();
    const send = (body, type) => q.respond({ status: 200, contentType: type, body });
    if (q.url().startsWith(ORIGIN)) {
      if (top === '') return send(PAGE, 'text/html');
      if (top === 'favicon.ico') return q.respond({ status: 204 });
      if (top === 'data.json') return send(JSON.stringify(film.data), 'application/json');
      const file = top === 'film' ? inside(film.film, path) : top === 'kit' ? inside(film.kit, path) : top === 'font' ? film.fonts[path] : null;
      if (file && existsSync(file)) return send(readFileSync(file), TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream');
      note(`${path || top} does not exist`);
      return q.respond({ status: 404, body: '' });
    }
    note(`a film cannot load ${q.url().slice(0, 120)}: everything has to be in its folder`);
    return q.abort();
  });
  await p.goto(`${ORIGIN}?scale=${scale}`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction('window.READY || window.FAILED', { timeout: 300_000, polling: 50 }).catch(() => note('the film was not ready after 5 minutes'));
  const failed = await p.evaluate('window.FAILED');
  if (failed || trouble.length) { await p.close(); throw new Error([...new Set([failed, ...trouble].filter(Boolean))].join('\n')); }
  p.trouble = trouble;
  pages.set(key, p);
  return p;
}

/** Runs something in the page, and fails on what went wrong in it. */
async function ask(p, f, ...args) {
  const answer = await p.evaluate(f, ...args);
  if (p.trouble.length) throw new Error(p.trouble.splice(0).join('\n'));
  return answer;
}
const shoot = (p, options) => p.screenshot({ optimizeForSpeed: true, ...options });

const ops = {
  async open(job) {
    for (const p of pages.values()) await p.close();
    pages.clear(); film = job;
    return { renderer: await ask(await page(job.scale ?? 1), () => window.FILM.renderer) };
  },
  async log({ times, scale = 1 }) { return { drawn: await ask(await page(scale), (ts) => ts.map((t) => window.FILM.log(t)), times) }; },
  async frame({ t, scale = 1, captions = true, path }) {
    const p = await page(scale), drawn = await ask(p, (t, c) => window.FILM.draw(t, c), t, captions);
    await shoot(p, path.endsWith('.png') ? { path } : { path, type: 'jpeg', quality: 95 });
    return { drawn };
  },
  async small({ times, width }) { return { frames: await ask(await page(width / 1080), (ts) => ts.map((t) => window.FILM.small(t)), times), width: Math.round(width), height: Math.round(width * 1920 / 1080) }; },
  async record({ from, to, fps, scale, wav, out, crf, preset, duration, name }) {
    const all = await Promise.all(Array.from({ length: PAGES }, (_, n) => page(scale, n)));
    const ff = spawn('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', 'pipe:0', ...(wav ? ['-i', wav] : []),
      '-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
      '-c:v', 'libx264', '-preset', preset, '-crf', String(crf), '-maxrate', '14M', '-bufsize', '28M', ...(wav ? ['-c:a', 'aac', '-b:a', '192k'] : []), '-movflags', '+faststart', '-t', String(duration), out], { stdio: ['pipe', 'ignore', 'pipe'] });
    let said = '', gone = false; ff.stderr.on('data', (b) => (said = (said + b).slice(-2000))); ff.stdin.on('error', () => (gone = true));
    const closed = new Promise((ok) => ff.on('close', ok)), done = new Map(), began = Date.now();
    let next = from, write = from;
    const ahead = PAGES * 8;                      // so finished frames do not pile up in memory
    await Promise.all(all.map(async (p) => {
      while (next < to && !gone) {
        const f = next++;
        await ask(p, (t) => void window.FILM.draw(t, true), f / fps);
        done.set(f, await shoot(p, { type: 'jpeg', quality: 97 }));
        while (done.has(write)) {
          const bytes = done.get(write); done.delete(write++);
          if (!ff.stdin.write(bytes)) await Promise.race([new Promise((ok) => ff.stdin.once('drain', ok)), closed]);
          if (write % 150 === 0) process.stderr.write(`${name} ${write - from}/${to - from} ${Math.round((Date.now() - began) / 1000)}s\n`);
        }
        while (f - write > ahead && !gone) await new Promise((ok) => setTimeout(ok, 20));
      }
    }));
    ff.stdin.end();
    if (await closed) throw new Error(`ffmpeg failed: ${said}`);
    return { seconds: (Date.now() - began) / 1000 };
  },
};

async function leave(code = 0) {
  await Promise.all(browsers.map((b) => b.close().catch(() => {})));
  if (profile) rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
  process.exit(code);
}
for (const name of ['SIGTERM', 'SIGINT']) process.once(name, () => void leave(1));

for await (const line of createInterface({ input: process.stdin })) {
  let answer;
  try { const { op, ...job } = JSON.parse(line); answer = { ok: true, ...await ops[op](job) }; } catch (error) { answer = { ok: false, error: String(error?.message ?? error) }; }
  process.stdout.write(JSON.stringify(answer) + '\n');
}
await leave();
