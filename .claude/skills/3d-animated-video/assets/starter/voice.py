"""Narration sets the timing. Give Voice the script, one entry per shot, and take shot starts and cue
times from it. Before anything is recorded it estimates from word lengths. Once a recording exists the
same film.py retimes itself to the real delivery.

    from voice import Voice
    V = Voice([('hook', 'How does an app pick your driver?'), ('map', 2.0), ('offer', 'It starts with who is closest.')])
    Shot('hook', V.start('hook'), ...)          DURATION = V.duration
    CUES = dict(ring=V.said('offer', 'closest'))     VOICE = V

A number instead of text is a silent shot of that many seconds.

Recordings go in voice/ as wav, m4a, mp3, aiff or flac:
    voice/take.wav       the whole script in one go, pausing a little between shots
    voice/<shot>.wav     one shot on its own. Overrides that part of the take, so a fluffed line is easy to redo

Run python3 voice.py to see the plan, and after recording to see how the words were matched."""
import difflib, hashlib, json, re, subprocess, sys
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parent
KINDS = ('.wav', '.m4a', '.mp3', '.aiff', '.aif', '.flac')
RATE = 48000

NUMBERS = dict(zip(map(str, range(13)), 'zero one two three four five six seven eight nine ten eleven twelve'.split()))
def plain(w): w = re.sub(r"[^a-z0-9%$]", '', w.lower().replace('’', '')); return NUMBERS.get(w, w)
def seconds(word):
    """Rough spoken length of one word with the pause its punctuation asks for. About 150 words a minute."""
    w = word.strip('“”"\'’()'); digits = sum(c.isdigit() for c in w)
    return .13 + .040 * len(w) + .14 * digits + (.30 if w[-1:] in '.?!' else .15 if w[-1:] in ',;:—' else 0)
def decode(path, rate=RATE, channels=1):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path), '-af', 'highpass=f=65', '-f', 'f32le', '-ar', str(rate), '-ac', str(channels), '-'])
    return np.frombuffer(raw, '<f4')

def speech(x, rate=16000):
    """Spoken stretches of a mono clip as (start, end) seconds."""
    hop = rate // 50; n = len(x) // hop
    if n < 3: return []
    e = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1)); e = np.convolve(e, np.ones(3) / 3, 'same')
    on = e > max(np.percentile(e, 8) * 2.6, np.percentile(e, 95) * .06); out = []
    for i in np.flatnonzero(on):
        t = i * hop / rate
        if out and t - out[-1][1] < .14: out[-1][1] = t + hop / rate
        else: out.append([t, t + hop / rate])
    return [tuple(s) for s in out if s[1] - s[0] > .06]

def transcribe(path):
    """Words with times from a local recognizer, or None. voice/<name>.words.json is used first when
    present: a list of {"word", "start", "end"} from any tool."""
    ready = path.with_suffix('.words.json')
    if ready.exists(): return [(w.get('word', w.get('text', '')), w['start'], w['end']) for w in json.loads(ready.read_text())]
    s = path.stat(); memo = path.parent / '.heard' / f'{path.stem}-{s.st_size}-{s.st_mtime_ns}.json'
    if memo.exists(): return [tuple(w) for w in json.loads(memo.read_text())]
    try: from faster_whisper import WhisperModel
    except ImportError: return None
    print(f'voice: aligning {path.name}', file=sys.stderr)
    try:
        try: model = WhisperModel('small', device='cpu', compute_type='int8', local_files_only=True)
        except Exception: model = WhisperModel('small', device='cpu', compute_type='int8')   # first use downloads about 480 MB
        got, _ = model.transcribe(str(path), word_timestamps=True, vad_filter=False)
        words = [(w.word, w.start, w.end) for s in got for w in s.words]
        memo.parent.mkdir(exist_ok=True); memo.write_text(json.dumps(words)); return words
    except Exception as e:
        print(f'voice: recognizer failed ({e}). Using pauses instead.', file=sys.stderr); return None

def spread(words, spans):
    """Place words across spoken stretches in proportion to their estimated length."""
    total = sum(b - a for a, b in spans) or 1; need = [seconds(w) for w in words]; k = total / sum(need); out = []; used = 0
    def clock(u):
        for a, b in spans:
            if u <= b - a + 1e-6: return a + u
            u -= b - a
        return spans[-1][1]
    for n in need: out.append((clock(used), clock(used + n * k * .96))); used += n * k
    return out

def align(words, heard):
    """Times for every script word. Unmatched words are interpolated between matched neighbours."""
    a, b = [plain(w) for w in words], [plain(h[0]) for h in heard]; times = [None] * len(words)
    for i, j, n in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(n): times[i + k] = (heard[j + k][1], heard[j + k][2])
    hit = sum(t is not None for t in times) / max(1, len(words)); i = 0
    while i < len(times):
        if times[i] is None:
            j = i
            while j < len(times) and times[j] is None: j += 1
            lo = times[i - 1][1] if i else heard[0][1]; hi = times[j][0] if j < len(times) else max(lo + .1, heard[-1][2])
            times[i:j] = spread(words[i:j], [(lo, max(hi, lo + .05 * (j - i)))]); i = j
        else: i += 1
    return times, hit

def split_by_pauses(groups, x):
    """No recognizer: choose the pauses that best match where each shot should end."""
    spans = speech(x); want = np.cumsum([sum(seconds(w) for w in g) for g in groups]); first, last = spans[0][0], spans[-1][1]
    want = first + want / want[-1] * (last - first); gaps = [(a[1], b[0]) for a, b in zip(spans, spans[1:])]; n = len(groups) - 1
    assert len(gaps) >= n, f'found {len(gaps)} pauses but need {n}. Pause between shots, or record one file per shot.'
    cost = lambda i, g: abs((g[0] + g[1]) / 2 - want[i]) - 2.2 * min(.9, g[1] - g[0])
    best = {(-1, -1): (0, [])}
    for i in range(n):
        nxt = {}
        for (_, j), (c, path) in best.items():
            for k in range(j + 1, len(gaps) - (n - 1 - i)):
                v = c + cost(i, gaps[k])
                if (i, k) not in nxt or v < nxt[i, k][0]: nxt[i, k] = (v, path + [k])
        best = nxt
    cuts = [gaps[k] for k in min(best.values(), key=lambda v: v[0])[1]] if n else []; out = []; edges = [(0, first)] + cuts + [(last, last)]
    for i, g in enumerate(groups):
        lo, hi = edges[i][1], edges[i + 1][0]
        out += spread(g, [(max(a, lo), min(b, hi)) for a, b in spans if b > lo and a < hi])
    return out

class Voice:
    def __init__(self, script, folder='voice', gap=.12, tail=1.3):
        """gap is the breath between shots, tail the hold after the last word."""
        self.script = [(n, t) for n, t in script]; self.folder = ROOT / folder; self.gap, self.tail = gap, tail
        names = [n for n, _ in self.script]; assert len(set(names)) == len(names), 'shot names in the script must be unique'
        self._plan()

    def _file(self, stem): return next((self.folder / (stem + k) for k in KINDS if (self.folder / (stem + k)).exists()), None)

    def _plan(self):
        files = {n: self._file(n) for n, t in self.script if isinstance(t, str)}; take = self._file('take')
        stamp = [(str(p), p.stat().st_mtime_ns, p.stat().st_size) for p in [take, *files.values()] if p]
        stamp += [(str(p), p.stat().st_mtime_ns) for p in sorted(self.folder.glob('*.words.json'))] if self.folder.exists() else []
        key = hashlib.sha1(json.dumps([self.script, stamp, self.gap, self.tail, 5]).encode()).hexdigest(); cache = self.folder / 'timing.json'
        if stamp and cache.exists():
            d = json.loads(cache.read_text())
            if d.get('key') == key: self.shots, self.words, self.notes, self.duration = d['shots'], d['words'], d['notes'], d['duration']; return
        self.notes = []; clips = {}
        spoken = [(n, t.split()) for n, t in self.script if isinstance(t, str)]
        if take:
            flat = [w for n, ws in spoken for w in ws]; x = decode(take, 16000); heard = transcribe(take)
            if heard: times, hit = align(flat, heard); self._compare(flat, heard, hit, take.name)
            else: times = split_by_pauses([ws for _, ws in spoken], x)
            i = 0; bounds = []
            for n, ws in spoken: bounds.append((n, ws, times[i:i + len(ws)])); i += len(ws)
            for k, (n, ws, ts) in enumerate(bounds):   # cut just ahead of the first word of each shot
                lo = 0 if not k else max((bounds[k - 1][2][-1][1] + ts[0][0]) / 2, ts[0][0] - .16)
                hi = len(x) / 16000 if k == len(bounds) - 1 else max((ts[-1][1] + bounds[k + 1][2][0][0]) / 2, bounds[k + 1][2][0][0] - .16)
                if not k: lo = max(0, ts[0][0] - .16)
                if k == len(bounds) - 1: hi = min(hi, ts[-1][1] + .25)
                clips[n] = (str(take), lo, hi, [(a - lo, b - lo) for a, b in ts], 0., 0.)
        for n, ws in spoken:
            if not files[n]: continue
            x = decode(files[n], 16000); spans = speech(x); assert spans, f'{files[n].name} is silent'
            heard = transcribe(files[n]); lo, hi = max(0, spans[0][0] - .06), min(len(x) / 16000, spans[-1][1] + .10)
            if heard: ts, hit = align(ws, heard); self._compare(ws, heard, hit, files[n].name)
            else: ts = spread(ws, spans)
            clips[n] = (str(files[n]), lo, hi, [(max(0, a - lo), max(0, b - lo)) for a, b in ts], .10, self.gap)
        t = 0.; self.shots = {}; self.words = []
        for n, text in self.script:
            if not isinstance(text, str): self.shots[n] = dict(start=t, end=t + text, clip=None); t += text; continue
            ws = text.split()
            if n in clips: path, lo, hi, ts, lead, gap = clips[n]; length = hi - lo; clip = [path, lo, hi, t + lead]
            else:
                lead, gap, clip = .06, self.gap, None; ts = []; u = 0.
                for w in ws: ts.append((u, u + seconds(w) * .92)); u += seconds(w)
                length = u
                if stamp: self.notes.append(f'{n} is not recorded yet, its timing is an estimate')
            self.words += [[w, round(t + lead + a, 3), round(t + lead + b, 3), n] for w, (a, b) in zip(ws, ts)]
            self.shots[n] = dict(start=t, end=t + lead + length + gap, clip=clip); t = self.shots[n]['end']
        self.duration = round(t + self.tail, 2)
        if stamp: self.folder.mkdir(exist_ok=True); cache.write_text(json.dumps(dict(key=key, shots=self.shots, words=self.words, notes=self.notes, duration=self.duration), indent=1))

    def _compare(self, words, heard, hit, name):
        a, b = [plain(w) for w in words], [plain(h[0]) for h in heard]; diffs = []
        for op, i, j, k, l in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
            if op != 'equal': diffs.append(f'script "{" ".join(words[i:j])}" heard "{"".join(h[0] for h in heard[k:l]).strip()}"')
        if hit < .75: self.notes.append(f'{name}: only {hit:.0%} of the script was recognized. Check that the script matches the recording.')
        self.notes += [f'{name}: {d}' for d in diffs[:12]]

    @property
    def recorded(self): return any(s['clip'] for s in self.shots.values())
    def start(self, shot): return round(self.shots[shot]['start'], 3)
    def end(self, shot): return round(self.shots[shot]['end'], 3)
    def said(self, shot, word, nth=1, after=False):
        """When a word is spoken in a shot, or when it ends with after=True."""
        hits = [w for w in self.words if w[3] == shot and plain(w[0]) == plain(word)]
        if len(hits) < nth: raise ValueError(f'"{word}" is not said {nth} time(s) in {shot}: {" ".join(w[0] for w in self.words if w[3] == shot)}')
        return hits[nth - 1][2 if after else 1]

    def subtitles(self, words=4, chars=20):
        """Short phrases as (start, end, text). Breaks fall at punctuation and shot changes first, then where
        the phrase stays whole: no lone last word, and no line ending on "the" or "your"."""
        weak = set('a an the of to in on at for and or but is are was your my their its our this that which it how if as by with from not'.split())
        clauses = [[]]
        for w in self.words:
            if clauses[-1] and clauses[-1][-1][3] != w[3]: clauses.append([])
            clauses[-1].append(w)
            if w[0].strip('”"’)')[-1:] in '.?!,;:—': clauses.append([])
        out = []
        for c in filter(None, clauses):
            best = [(0., 0)] + [None] * len(c)      # best[i]: cheapest way to set the first i words
            for i in range(1, len(c) + 1):
                for j in range(max(0, i - words), i):
                    n = len(' '.join(w[0] for w in c[j:i]))
                    if n > chars and i - j > 1: continue
                    cost = best[j][0] + 1 + ((chars * .75 - n) / chars) ** 2 * 2 + (1.5 if i - j == 1 and len(c) > 1 else 0) + (1.2 if i < len(c) and plain(c[i - 1][0]) in weak else 0)
                    if best[i] is None or cost < best[i][0]: best[i] = (cost, j)
            i = len(c); part = []
            while i: j = best[i][1]; part.append([c[j][1], c[i - 1][2], ' '.join(w[0] for w in c[j:i])]); i = j
            out += part[::-1]
        edges = [s['start'] for s in self.shots.values()]      # a phrase never hangs over a cut into the next shot
        for a, b in zip(out, out[1:]):
            cut = next((e for e in edges if a[1] - .02 <= e <= b[0]), None)
            if cut is not None and b[0] - cut < .5: a[1], b[0] = min(cut, a[1] + .5), cut
            else: a[1] = b[0] if b[0] - a[1] < .5 else a[1] + .25
        if out: out[-1][1] += .4
        return out

    def track(self):
        """Mono narration at 48 kHz, laid out on the film's clock. Silence where nothing is recorded."""
        y = np.zeros(int(self.duration * RATE), 'float32'); cache = {}
        for s in self.shots.values():
            if not s['clip']: continue
            path, lo, hi, at = s['clip']
            if path not in cache: cache[path] = decode(path)
            x = cache[path][int(lo * RATE):int(hi * RATE)].copy(); f = min(len(x) // 2, RATE // 120)
            if not f: continue
            x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); i = int(at * RATE); x = x[:len(y) - i]; y[i:i + len(x)] += x
        return y

    def level(self, t):
        """Loudness of the narration around t, 0 to 1. Drives ch[VOICE] for mouths and meters."""
        if not hasattr(self, '_level'):
            if self.recorded:
                y = self.track(); h = RATE // 50; n = len(y) // h; e = np.sqrt(np.mean(y[:n * h].reshape(n, h) ** 2, axis=1)); e = np.convolve(e, [.25, .5, .25], 'same')
                self._level = np.clip(e / max(1e-5, np.percentile(e[e > e.max() * .05], 85)), 0, 1) if e.max() > 0 else e
            else:
                g = np.arange(0, self.duration, .02); self._level = np.zeros(len(g))
                for _, a, b, _ in self.words: self._level = np.maximum(self._level, np.where((g >= a) & (g <= b), np.sin(np.pi * np.clip((g - a) / (b - a), 0, 1)) ** .7 * .85, 0))
        i = int(t * 50); return float(self._level[i]) if 0 <= i < len(self._level) else 0.

    def report(self):
        print(f'{"recorded" if self.recorded else "estimated"} timing, {self.duration:.1f}s, {len(self.words)} words')
        for n, s in self.shots.items():
            text = ' '.join(w[0] for w in self.words if w[3] == n) or '(silent)'
            print(f'  {s["start"]:6.2f} {s["end"] - s["start"]:5.2f}s  {n:<12} {text}')
        for n in self.notes: print('  note:', n)

if __name__ == '__main__':
    from kit import film
    V = getattr(film, 'VOICE', None)
    if V is None: sys.exit('film.py has no VOICE. See the top of voice.py.')
    V.report()
