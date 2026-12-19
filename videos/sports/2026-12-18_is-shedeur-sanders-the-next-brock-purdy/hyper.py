"""The line to the browser that draws the film. Everything on screen is in world.js, and this sends it what it needs: the
shots and cues from film.py, the stats, the colours and fonts, the captions and the sponsor. hyper/stage.mjs is on the other end."""
import atexit, base64, json, subprocess, threading
from pathlib import Path
import numpy as np
from kit import CAPTION, CHANNEL, COLORS, REPO, SAFE, duration, film, root, shots
from fonts import FILES, _file
from stats import Say, book, stat
STAGE = REPO / 'hyper/stage.mjs'

class Stage:
    def __init__(self, data=None, folder=root, world='world.js'):
        if not (REPO / 'hyper/node_modules').is_dir(): raise SystemExit('HyperFrames is not installed here. Run: npm ci --prefix hyper')
        self.p = subprocess.Popen(['node', str(STAGE)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True); self.lock = threading.Lock(); atexit.register(self.close)
        self.renderer = self('open', film=str(folder), kit=str(root), fonts={role: _file(role)[0] for role in FILES}, data={**(data or facts()), 'world': world, 'fonts': dict.fromkeys(FILES, 1)})['renderer']
    def __call__(self, op, **job):
        with self.lock:
            try: self.p.stdin.write(json.dumps(dict(job, op=op), default=float) + '\n'); self.p.stdin.flush(); line = self.p.stdout.readline()
            except BrokenPipeError: line = ''
        if not line: raise SystemExit('The browser that draws the film stopped. If it says nothing above, the server may be out of memory.')
        answer = json.loads(line)
        if not answer.pop('ok'): raise SystemExit(f'world.js: {answer["error"]}')
        return answer
    def close(self):
        if self.p.poll() is not None: return
        try: self.p.stdin.close(); self.p.wait(20)
        except Exception: self.p.kill()

    def words(self, times, scale=1):
        """Everything that is written on screen at each of these times."""
        return [[Drawn(d) for d in one] for one in self('log', times=[float(t) for t in times], scale=scale)['drawn']]
    def frame(self, t, path, width=1080, captions=True): return [Drawn(d) for d in self('frame', t=float(t), path=str(path), scale=width / 1080, captions=captions)['drawn']]
    def small(self, times, width=162):
        """Tiny pictures without captions, as arrays."""
        out = []
        for i in range(0, len(times), 60):
            a = self('small', times=[float(t) for t in times[i:i + 60]], width=width); out += [np.frombuffer(base64.b64decode(f), 'uint8').reshape(a['height'], a['width'], 3) for f in a['frames']]
        return out

class Drawn:
    """One text on screen. `text` knows its stats again, like on the page."""
    def __init__(self, d):
        self.box, self.size, self.font, self.seen = d['box'], d['size'], d['font'], d['seen']
        self.text = d['text'] if d['kind'] == 'plain' else Say(d['text'], [find(i) for i in d['stats']], d['final'], d['kind'])

def find(id):
    name, _, x = id.partition('['); one = stat(name)
    return next(s for s in one if str(s.x) == x[:-1]) if isinstance(one, list) else one

def facts():
    from lettering import ROWS
    from sponsor import current
    cues = getattr(film, 'CUES', {}); assert all(isinstance(v, (int, float)) for v in cues.values()), 'CUES are names with a time from V.start or V.said'
    return dict(shots=[dict(name=s.name, start=s.start, end=s.end) for s in shots], duration=duration, cues=cues, rows=ROWS, stats=book()['stats'], colors=COLORS, caption=CAPTION, safe=SAFE, sponsor=current(), end_card=CHANNEL['end_card'])

_stage = None
def stage():
    global _stage
    if _stage is None: _stage = Stage()
    return _stage
