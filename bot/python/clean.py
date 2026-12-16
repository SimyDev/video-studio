"""Cleans up a recording: removes background noise, finds what should be cut, and evens out the loudness.

  .venv/bin/python clean.py find <kit folder> <recording> [names to listen for]
  .venv/bin/python clean.py render <recording>
  .venv/bin/python clean.py takes <recording> <phrase> [about when, in seconds]
  .venv/bin/python clean.py stutters <recording>

The recording itself is only ever read. Everything goes in a clean/ folder next to it:
  denoised.wav   the whole recording without background noise (DeepFilterNet)
  plan.json      the words and the cuts, in seconds of the recording. Each cut has "cut": true or false
  take.wav       what the film uses: denoised, cut, and evened out (FFmpeg loudnorm)

find does everything. render makes take.wav again after "cut" was changed in plan.json. takes changes nothing: it listens
again, 10 s around the time or to all of it, and prints every time the phrase was said as JSON. stutters changes nothing
either: it listens to what's left in take.wav for stumbles that find missed, and prints them as JSON."""
import difflib, functools, json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np

DEEP_FILTER = Path(__file__).resolve().parents[1] / 'tools/deep-filter'
RATE = 48000
HOP = RATE // 100                       # everything is decided in steps of 10 ms
LONG_PAUSE, KEPT_PAUSE = .5, .35        # seconds. A longer pause is shortened, not removed: speech needs some air
LOUDNESS = 'I=-16:TP=-1.5:LRA=7'
# Whisper leaves out fillers and stutters unless the text before it is full of them.
VERBATIM = 'Um, uh, so, uh, I I was, like, um, going to the the, uh, store. Hmm. And, um, we w- we went, er, home.'

# It writes the way the text before it is written: with punctuation, and a score as 9-4.
WRITTEN = "OK, here it is. They are 9-4, 3rd in the league. Ready? Let's go."

# ---- What to cut. Works on (text, start, end) words.

FILLERS = re.compile(r'(u+[hm]+|uhm+|e+r+m*|e+h+|a+h+|h+m+|m+h*m+|mhm)$')
DOUBLED = set('that had very really no yes so bye ha far long many much never more again now well is do'.split())   # people say these twice on purpose
LINKS = set('and but so or then now well the a an oh ok okay um uh'.split())       # come and go between two takes of a phrase
plain = lambda w: re.sub(r"[^\w]", '', w.lower().replace('’', "'"))
broken = lambda w: w.rstrip('.,').endswith('-')           # a word that was cut off: "w-"

def join_tokens(tokens):
    """Whisper splits "door-dash" and "how-" into pieces. Only a piece with a space in front starts a word."""
    out = []
    for text, a, b in tokens:
        if out and (not text.startswith(' ') or not plain(text)): out[-1] = [out[-1][0] + text.strip(), out[-1][1], max(b, out[-1][2])]
        elif plain(text): out.append([text.strip(), a, b])
    return out

def find_cuts(words):
    """What to cut, as (first word, last word, kind, sure). Not sure means it's only offered."""
    fill = {i for i, w in enumerate(words) if FILLERS.match(plain(w[0]))}
    left = [i for i in range(len(words)) if i not in fill]          # "the, uh, the" is a repeat once the filler is gone
    said = [plain(words[i][0]) for i in left]; n = len(left); at = 0; found = []
    ends = lambda k: words[left[k]][0].rstrip('"”')[-1:]            # the punctuation after a word
    def fresh(k):       # the start of a phrase
        return k == 0 or ends(k - 1) in tuple('.?!,;:-…') or words[left[k]][1] - words[left[k - 1]][2] > .2
    def look(size):
        """Whether the next `size` words are said again right after. Returns (kind, sure)."""
        first, again = said[at:at + size], said[at + size:at + 2 * size + 3]; last = at + size - 1
        new_sentence = ends(last) in tuple('.?!'); same = 0
        while same < min(size, len(again)) and first[same] == again[same]: same += 1
        if same == size:                                            # word for word
            if size >= 5: return 'sentence', True
            if size > 1: return 'repeat', not new_sentence          # "not during the trial. During the trial, ..."
            if new_sentence: return None                            # "jumps in. In a few seconds"
            stumbled = left[last + 1] - left[last] > 1 or (ends(last) == ',' and first[0] in ('that', 'is', 'do', 'had'))
            return 'repeat', stumbled or first[0] not in DOUBLED
        if not same: return None
        if broken(words[left[last]][0]) and size <= 6: return 'restart', True
        if size >= 5 and same >= 2 and fresh(at) and fresh(last + 1):     # said again, a little differently
            alike = sum(m.size for m in difflib.SequenceMatcher(None, first, again, autojunk=False).get_matching_blocks()) / size
            if alike >= .7: return 'sentence', True
        if size <= 5 and same >= 2 and size - same <= 2 and fresh(last + 1) and not new_sentence: return 'restart', False
    def echo():
        """A phrase that breaks off and is said again a few words on: "It ends, and it ends with". Text alone can't tell that
        from a sentence that goes on, but the pause in the word times can. Returns (how many words to cut, kind, sure)."""
        gap = lambda k: words[left[k + 1]][1] - words[left[k]][2]
        if not fresh(at): return None
        for size in range(min(40, n - at - 2), 1, -1):
            first = said[at:at + size]; end = at + size - 1
            if len(set(first) - LINKS) < min(2, size): continue
            for between in range(1, 4 if size > 2 else 3):
                again = end + 1 + between; links = said[end + 1:again]
                if said[again:again + size] != first: continue
                if size == 2 and set(links) - LINKS: continue
                near = words[left[again]][1] - words[left[end]][2] < 3
                stop = max(range(end, again), key=gap)          # up to the longest pause before the second time
                if near and size >= 5 and not set(links) - LINKS: return stop - at + 1, 'sentence', True      # nobody says that much twice on purpose
                if near and gap(stop) >= .15: return stop - at + 1, 'repeat', False
        return None
    while at < n:
        hit = None
        for size in range(min(80, n - at - 1), 0, -1):              # the longest first
            hit = look(size)
            if hit: break
        if not hit and at < n - 1:
            size = 1; w, nxt = words[left[at]][0], said[at + 1]; starts = nxt != said[at] and nxt.startswith(said[at])
            if broken(w): hit = ('restart', starts)                 # "w- we" is sure, a lone "how-" is not
            elif starts and ends(at) == ',': hit = ('restart', bool(re.fullmatch(said[at] + r"['’]\w+\W*", words[left[at + 1]][0].lower())))     # "I, I've"
        if not hit:
            hit = echo()
            if hit: size, *hit = hit
        if not hit: at += 1; continue
        found.append([left[at], left[at + size - 1], *hit]); at += size
    out = []
    for c in sorted(found + [[i, i, 'filler', True] for i in fill]):
        if out and c[0] <= out[-1][1]: continue                     # a filler inside a repeat
        if out and out[-1][3] and c[3] and c[0] == out[-1][1] + 1:  # side by side: one cut
            out[-1][1] = c[1]
            if c[2] != 'filler': out[-1][2] = c[2]
        else: out.append(c)
    return [tuple(c) for c in out]

# ---- The audio.

def run(*command): return subprocess.run([str(c) for c in command], check=True, capture_output=True)
def tool(*command):
    try: return run(*command)
    except FileNotFoundError: sys.exit(f'clean: {command[0]} is missing. bot/scripts/get-deep-filter.sh gets it.' if command[0] == DEEP_FILTER else f'clean: {command[0]} is not installed.')
    except subprocess.CalledProcessError as e: sys.exit(f'clean: {Path(str(command[0])).name} failed: {e.stderr.decode(errors="replace").strip()[-300:]}')

def read_wav(path):
    with wave.open(str(path)) as f: return np.frombuffer(f.readframes(f.getnframes()), '<i2').astype('float32') / 32768

def write_wav(path, x):
    with wave.open(str(path), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE); f.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())

def denoise(recording, folder):
    """The whole recording without noise, at the same times. A quiet one is turned up first, so 16 bits are plenty."""
    heard = tool('ffmpeg', '-hide_banner', '-nostats', '-i', recording, '-ac', '1', '-af', 'volumedetect', '-f', 'null', '-').stderr.decode()
    peak = float(re.search(r'max_volume: (\S+) dB', heard)[1]); work = folder / 'work'; work.mkdir(exist_ok=True)
    source = work / 'denoised.wav'; done = work / 'out' / source.name
    tool('ffmpeg', '-v', 'error', '-y', '-i', recording, '-ac', '1', '-ar', RATE, '-af', f'volume={-3 - peak:.2f}dB', '-c:a', 'pcm_s16le', source)
    tool(DEEP_FILTER, '--compensate-delay', '--output-dir', done.parent, source)
    if abs(len(read_wav(done)) - len(read_wav(source))) > RATE / 20: sys.exit('clean: the noise removal changed the length of the recording.')
    done.replace(folder / 'denoised.wav'); source.unlink(); done.parent.rmdir(); work.rmdir()

def level(x):
    """Loudness of each 10 ms."""
    n = len(x) // HOP; e = np.sqrt(np.mean(x[:n * HOP].reshape(n, HOP) ** 2, axis=1)); return np.convolve(e, np.ones(3) / 3, 'same')
def voiced(e): return e > np.percentile(e, 95) * .035

def runs(mask):
    """Stretches of True as (start, end)."""
    edge = np.flatnonzero(np.diff(np.concatenate([[0], mask.astype('i1'), [0]]))); return list(zip(edge[::2].tolist(), edge[1::2].tolist()))

def kept_steps(x, plan, shorten):
    """Which 10 ms steps stay, and the pauses that were shortened."""
    e = level(x); loud = voiced(e); keep = np.ones(len(e), bool); words = plan['words']
    def quietest(lo, hi, near):     # cut where it can't be heard
        lo, hi = max(0, round(lo * 100)), min(len(e), round(hi * 100) + 1)
        if hi <= lo: return min(len(e), max(0, round(near * 100)))
        at = np.arange(lo, hi); return int(at[np.argmin(e[lo:hi] + e.max() * 1e-4 * np.abs(at - near * 100))])
    for c in plan['cuts']:
        if not c['cut']: continue
        before = max([w['end'] for w in words if w['end'] <= c['start'] + .02 and w.get('cut') != c['id']], default=0.)
        after = min([w['start'] for w in words if w['start'] >= c['end'] - .02 and w.get('cut') != c['id']], default=len(e) / 100)
        short = c['end'] - c['start'] < .2      # Whisper often can't say when an "um" was, only what it was between
        a = quietest(before - .03 if short else max(before - .03, c['start'] - .12), c['start'] + (.02 if short else .05), before if short else c['start']) if before > 0 else 0
        b = quietest(max(c['end'] - .05, after - .12), after + .03, after) if after < len(e) / 100 else len(e)
        keep[a:b] = False
    pauses = []
    if shorten:
        left = np.flatnonzero(keep)
        for a, b in runs(~loud[left]):
            edge = a == 0 or b == len(left); allow = .3 if edge else KEPT_PAUSE
            if (b - a) / 100 <= (allow if edge else LONG_PAUSE): continue
            head = 0 if a == 0 else round(allow * 100) if b == len(left) else round(allow * 57)     # a little more after a word than before one
            gone = left[a + head:b - (round(allow * 100) - head)]; keep[gone] = False
            if not edge: pauses.append(dict(at=round(left[a] / 100, 2), seconds=round((b - a) / 100, 2)))
    return keep, pauses

def render(folder, pauses=True):
    """Makes take.wav from plan.json."""
    plan = json.loads((folder / 'plan.json').read_text()); x = read_wav(folder / 'denoised.wav'); keep, shortened = kept_steps(x, plan, pauses and plan['shorten_pauses'])
    parts = runs(keep)
    if sum(b - a for a, b in parts) < 50: sys.exit('clean: the cuts would leave nothing of the recording.')
    fade = HOP // 2; ramp = np.linspace(0, 1, 2 * fade, dtype='float32'); y = np.concatenate([x[a * HOP:b * HOP] for a, b in parts]); at = 0
    for (a, b), (c, _) in zip(parts, parts[1:]):        # a 10 ms crossfade over each join, which moves nothing
        at += (b - a) * HOP; out, into = x[b * HOP - fade:b * HOP + fade], x[c * HOP - fade:c * HOP + fade]
        if len(out) == len(into) == 2 * fade: y[at - fade:at + fade] = out * (1 - ramp) + into * ramp
    cut = folder / 'cut.wav'; write_wav(cut, y)
    said = tool('ffmpeg', '-hide_banner', '-nostats', '-i', cut, '-af', f'loudnorm={LOUDNESS}:print_format=json', '-f', 'null', '-').stderr.decode()
    m = json.loads(said[said.rindex('{'):said.rindex('}') + 1])
    known = ':'.join(f'measured_{k}={m["input_" + v]}' for k, v in (('I', 'i'), ('TP', 'tp'), ('LRA', 'lra'), ('thresh', 'thresh'))) + f':offset={m["target_offset"]}'
    part = folder / 'take.part.wav'
    tool('ffmpeg', '-v', 'error', '-y', '-i', cut, '-af', f'loudnorm={LOUDNESS}:{known}', '-ar', RATE, '-ac', '1', '-c:a', 'pcm_s16le', part)
    part.replace(folder / 'take.wav'); cut.unlink()
    plan['kept'] = [[a / 100, b / 100] for a, b in parts]; plan['pauses'] = shortened; save(folder, plan)

def save(folder, plan):
    part = folder / 'plan.part'; part.write_text(json.dumps(plan, ensure_ascii=False, indent=1)); part.replace(folder / 'plan.json')

# ---- What was said.

def pieces(x):
    """Splits at the longest pauses, because Whisper only sees the VERBATIM text at the start of each 30 s."""
    e = level(x); gaps = runs(~voiced(e)); out = []; at = 0
    while len(e) - at > 2800:
        ok = [(b - a, (a + b) // 2) for a, b in gaps if at + 1000 < (a + b) // 2 < at + 2800]
        to = max(ok)[1] if ok else at + 2800
        out.append((at, to)); at = to
    return out + [(at, len(e))]

@functools.cache
def whisper():
    from faster_whisper import WhisperModel
    return WhisperModel('small', device='cpu', compute_type='int8', local_files_only=True)      # align.py's model, so it's there

SETTINGS = dict(language='en', word_timestamps=True, vad_filter=False, condition_on_previous_text=False)     # what it heard before makes it skip repeats
def listen(x, prompt=None):
    small = x[:len(x) // 3 * 3].reshape(-1, 3).mean(axis=1)         # 16 kHz
    got, _ = whisper().transcribe(small, initial_prompt=prompt, **SETTINGS)
    return [(w.word, float(w.start), float(w.end)) for s in got for w in s.words]

def transcript(x, prompt=None):
    """All words, heard piece by piece. In one go Whisper adds and skips words where its own 30 s windows meet."""
    return join_tokens([(w, p + a / 100, q + a / 100) for a, b in pieces(x) for w, p, q in listen(x[a * HOP:b * HOP], prompt)])
def verbatim(x):
    """Every word, fillers and stutters included."""
    return transcript(x, VERBATIM)

NUMBERS = {w: str(i) for i, w in enumerate('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split())}

def spelled(words, hinted, hint):
    """The words as they were heard, with names written the way the hearing with the hint has them. Nothing else is
    taken from that one, because Whisper sometimes writes down the hint itself, or leaves out words."""
    core = lambda w: re.sub(r'^\W+|\W+$', '', w); names = {core(w) for w in (hint or '').split() if core(w)[:1].isupper()}; out = []
    for op, a, b, c, d in difflib.SequenceMatcher(None, [plain(w[0]) for w in words], [plain(w[0]) for w in hinted], autojunk=False).get_opcodes():
        ours, theirs = words[a:b], hinted[c:d]
        if op == 'equal': out += [(w.replace(core(w), core(h[0])) if core(h[0]) in names else w, p, q) for (w, p, q), h in zip(ours, theirs)]; continue
        if op == 'replace' and len(theirs) == 1:
            new = core(theirs[0][0]); old = ' '.join(w[0] for w in ours); one, two = plain(old), plain(new)
            if new in names and len(two) > 3 and difflib.SequenceMatcher(None, one, two).ratio() >= .75:
                out.append((new + re.search(r'\W*$', old)[0], ours[0][1], ours[-1][2])); continue
        out += ours
    return out

def phrase_takes(phrase, words):
    """Every time a phrase was said, as (first word, last word). A take can miss or add a small word, be cut off ("en-"), or in a
    long phrase have another word."""
    split = lambda text: [NUMBERS.get(t, t) for t in re.findall(r"\w+", text.lower().replace("'", '').replace('’', ''))]
    want = split(phrase); heard = [(t, i, broken(w[0])) for i, w in enumerate(words) for t in split(w[0])]
    small = LINKS if set(want) - LINKS else set(); allowed = len([t for t in want if t not in small]) // 4; found = []
    cost = lambda t: 0 if t in small or FILLERS.match(t) else 1
    def same(t, h): return t == h[0] or (h[2] and t.startswith(h[0])) or (len(t) > 3 and difflib.SequenceMatcher(None, t, h[0]).ratio() >= .8)
    for i in range(len(heard)):
        # How far each start of the phrase can be matched from here: (cost, -words matched).
        row = [(sum(map(cost, want[:k])), 0) for k in range(len(want) + 1)]
        for j in range(i, min(len(heard), i + len(want) + 3)):
            new = [(row[0][0] + cost(heard[j][0]) + (j == i) * 99, 0)]; hit = []
            for k, t in enumerate(want):
                match = (row[k][0], row[k][1] - 1) if same(t, heard[j]) else None
                if match: hit.append((match[0] + sum(map(cost, want[k + 1:])), match[1]))
                skip = (row[k + 1][0] + cost(heard[j][0]) + (j == i) * 99, row[k + 1][1])      # a take starts with a word of the phrase
                new.append(min(x for x in (match, skip, (new[k][0] + cost(t), new[k][1])) if x))
            row = new
            if hit and min(hit)[0] <= allowed and (min(hit)[1] < 0): found.append((*min(hit), heard[i][1], heard[j][1]))
    out = []
    for c, m, a, b in sorted(found, key=lambda f: (f[0], f[1], f[3] - f[2], f[2])):
        if (not small or any(plain(words[k][0]) not in small for k in range(a, b + 1))) and all(b < p or q < a for p, q in out): out.append((a, b))
    return sorted(out)

def loose_ends(found, words):
    """Adds what was left of a take to it: "now we got the, | now we got", where only "now we got" was asked for."""
    out = []
    for (a, b), (c, _) in zip(found, found[1:] + [(len(words), 0)]):
        rest = words[b + 1:c]
        if c < len(words) and 0 < len(rest) <= 2 and all(plain(w[0]) in LINKS or broken(w[0]) for w in rest) and words[c][1] - rest[-1][2] >= .15: b = c - 1
        out.append((a, b))
    return out

NEAR = 10       # seconds to listen on both sides of a rough time
def takes(recording, phrase, about=None):
    """Listens again for one phrase, twice: what one hearing leaves out, the other may have."""
    x = read_wav(recording.parent / 'clean/denoised.wav'); length = len(x) / RATE
    if about is not None and about > length: sys.exit(f'clean: the recording is only {length:.0f} s long.')
    a, b = (0, length) if about is None else (max(0, about - NEAR), min(length, about + NEAR)); part = x[int(a * RATE):int(b * RATE)]; out = []
    for prompt in (VERBATIM, WRITTEN):
        words = transcript(part, prompt)
        for p, q in loose_ends(phrase_takes(phrase, words), words):
            one = [dict(word=w, start=round(s + a, 3), end=round(e + a, 3)) for w, s, e in words[p:q + 1]]
            if all(one[-1]['end'] <= t['start'] or t['end'] <= one[0]['start'] for t in out):
                out.append(dict(start=one[0]['start'], end=one[-1]['end'], text=' '.join(w['word'] for w in one), words=one))
    return sorted(out, key=lambda t: t['start'])

# ---- Stutters. Whisper tidies up short ones ("w- we") when it listens at normal speed, so this listens in another way, and
# also compares the sound with itself. On recordings with stutters added at known places, that finds three times as many.

STUTTERED = "I- I was, w- we went to the the, uh, st- store. And and then he, he said, the- they they were, um, g- going. It it was. You can, you can see."
SLOW, WINDOW = .75, 8           # speed, and seconds of the recording that are heard at once. Every moment is heard twice
SAME_SOUND = 1.1                # a distance below this is the same sound again

def hearings(x, folder):
    """The words of short, overlapping parts, slowed down and heard with a prompt full of stutters. Times are those of x."""
    fast, slow = folder / 'rescan.wav', folder / 'rescan-slow.wav'; write_wav(fast, x)
    try: tool('ffmpeg', '-v', 'error', '-y', '-i', fast, '-af', f'atempo={SLOW}', '-ar', RATE, '-ac', '1', '-c:a', 'pcm_s16le', slow); y = read_wav(slow)
    finally: fast.unlink(missing_ok=True); slow.unlink(missing_ok=True)
    e = level(x); length = len(x) / RATE; edges = [0.]
    def quiet(t):       # a part that starts inside a word makes a stutter out of it
        lo, hi = max(0, round((t - 1) * 100)), min(len(e), round((t + 1) * 100)); return (lo + int(np.argmin(e[lo:hi]))) / 100
    while length - edges[-1] > WINDOW / 2 + 2: edges.append(quiet(edges[-1] + WINDOW / 2))
    edges.append(length); out = []
    for i in range(max(1, len(edges) - 2)):
        a, b = edges[i], edges[min(i + 2, len(edges) - 1)]
        out.append([(w, a + p * SLOW, a + q * SLOW) for w, p, q in join_tokens(listen(y[int(a / SLOW * RATE):int(b / SLOW * RATE)], STUTTERED))])
    return out

def cepstra(x):
    """What each 10 ms sounds like, whatever its loudness."""
    y = x[:len(x) // 3 * 3].reshape(-1, 3).mean(axis=1); n = 400; y = np.concatenate([np.zeros(n // 2), y, np.zeros(n)])
    power = np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(y, n)[::160] * np.hanning(n), 512)) ** 2
    mel = lambda f: 2595 * np.log10(1 + f / 700); at = 700 * (10 ** (np.linspace(mel(80), mel(7600), 42) / 2595) - 1); f = np.fft.rfftfreq(512, 1 / 16000)
    bank = np.maximum(0, np.minimum((f - at[:-2, None]) / (at[1:-1] - at[:-2])[:, None], (at[2:, None] - f) / (at[2:] - at[1:-1])[:, None]))
    c = np.log(power @ bank.T + 1e-7) @ np.cos(np.arange(1, 14)[:, None] * (np.arange(40) + .5) * np.pi / 40).T
    return (c - c.mean(0)) / (c.std(0) + 1e-6) * np.linspace(1, .5, 13)

def distance(a, b):
    """How different two sounds are, when one may be said a little faster (dynamic time warping)."""
    d = np.sqrt(((a[:, None] - b[None]) ** 2).sum(-1)); n, m = d.shape; t = np.full((n + 1, m + 1), np.inf); t[0, 0] = 0
    for i in range(1, n + 1):
        for j in range(max(1, i * m // n - 6), min(m, i * m // n + 6) + 1): t[i, j] = d[i - 1, j - 1] + min(t[i - 1, j - 1], t[i - 1, j], t[i, j - 1])
    return float(t[n, m] / (n + m))

def doubles(x):
    """Short sounds that are made again right after, as (start, start of the second one, distance). The closest ones first."""
    c = cepstra(x); e = level(x); loud = voiced(e); s = np.convolve(e, np.ones(3) / 3, 'same'); out = []
    starts = [a for a in range(2, len(e) - 10) if loud[a] and (not loud[a - 1] or (s[a - 1] <= s[a - 2:a + 3].min() + 1e-9 and s[a - 1] < .45 * min(s[max(0, a - 12):a].max(), s[a:a + 12].max())))]
    for a, b in zip(starts, starts[1:]):
        n = int(np.flatnonzero(loud[a:b])[-1]) + 1
        if 7 <= b - a <= 55 and n >= 6 and b + n <= len(c): out.append((a / 100, b / 100, distance(c[a:a + n], c[b:b + n])))
    return sorted(out, key=lambda d: d[2])

def find_stutters(x, heard, same):
    """What to cut, in seconds of x. It's sure if it was heard in both parts that have it, or in one and the sound is doubled too."""
    loud = voiced(level(x)); found = []
    for part in heard:
        for a, b, kind, sure in find_cuts(part):
            start, end = part[a][1], part[b][2]
            # In silence Whisper hears the fillers it was just told about.
            if loud[round(start * 100):round(end * 100) + 1].sum() < 5: continue
            after = part[b + 1] if b + 1 < len(part) else None
            if after and after[1] - end < .3: end = max(end, after[1])
            found.append(dict(start=start, end=end, kind=kind, sure=sure, words=part[a:b + 1], next=after, times=1))
    out = []
    for f in sorted(found, key=lambda f: (f['start'] - f['end'])):      # the longest of the same ones
        twin = next((o for o in out if f['start'] < o['end'] and o['start'] < f['end']), None)
        if twin: twin['times'] += 1; twin['sure'] = twin['sure'] or f['sure']
        else: out.append(f)
    for a, b, d in same:
        twin = next((o for o in out if a < o['end'] + .1 and o['start'] - .1 < b), None)
        if twin:
            twin['times'] += 1
            if twin.get('exact'):       # "w- w- we": the sounds follow each other
                if abs(a - twin['end']) < .03 or abs(b - twin['start']) < .03: twin.update(start=min(a, twin['start']), end=max(b, twin['end']))
            elif twin['end'] - twin['start'] < .6 and len(twin['words']) == 1: twin.update(start=a, end=b, exact=True)      # the sound says it to 10 ms, Whisper doesn't
        else: out.append(dict(start=a, end=b, kind='stutter', sure=False, words=[], next=None, times=1, exact=True))
    return sorted(out, key=lambda f: f['start'])

def stutters(recording):
    """Stumbles that are still in take.wav, at their times in the recording."""
    folder = recording.parent / 'clean'; plan = json.loads((folder / 'plan.json').read_text()); x = read_wav(folder / 'take.wav')
    loud = voiced(level(read_wav(folder / 'denoised.wav'))); out = []; place = lambda a, b: to_source(a, b, plan['kept'], loud)
    word = lambda w: dict(zip(('word', 'start', 'end'), (w[0], *place(w[1], w[2]))))
    for f in find_stutters(x, hearings(x, folder), [d for d in doubles(x) if d[2] < SAME_SOUND]):
        start, end = place(f['start'], f['start'] + .01)[0], place(f['end'] - .01, f['end'])[1]
        if end - start > f['end'] - f['start'] + 1.5: continue      # there's already a cut in it, so it isn't one thing
        out.append(dict(kind=f['kind'], start=start, end=end, cut=f['sure'] and f['times'] > 1, words=[word(w) for w in f['words']], next=f['next'] and word(f['next'])))
    return out

def meant(x, words):
    """Whether a short repeat is just how the sentence goes, as in "as they put it, it works". Normally Whisper
    leaves stutters out, so if it writes both, both were probably meant."""
    said = [plain(w[0]) for w in words] * 2
    near = [plain(w[0]) for w in join_tokens(listen(x[max(0, int((words[0][1] - 4) * RATE)):int((words[-1][2] + 4) * RATE)]))]
    return any(near[i:i + len(said)] == said for i in range(len(near)))

def to_source(start, end, kept, loud):
    """A word's times in take.wav as times in the recording. A word is never spread over a cut: it goes where it can be heard."""
    at = 0.; best = None
    for a, b in kept:
        p, q = max(a, a + start - at), min(b, a + end - at); at += b - a
        if q < p and best: break
        if q < p: continue
        sound = (int(loud[round(p * 100):round(q * 100) + 1].sum()), q - p)
        if best is None or sound > best[0]: best = (sound, p, q)
    return (round(best[1], 3), round(best[2], 3)) if best else (kept[-1][1], kept[-1][1])

def unheard(x, plan):
    """Sounds as loud as speech that no word accounts for, as (start, end). Whisper sometimes skips a whole sentence."""
    loud = np.convolve(voiced(level(x)), np.ones(13), 'same') > 0; free = loud.copy(); out = []
    for w in plan['words'] + plan['cuts']: free[max(0, round(w['start'] * 100) - 12):round(w['end'] * 100) + 12] = False
    for a, b in runs(loud):
        # Word times often end early, so the rest of a word isn't a find. A sound on its own is, or a long one.
        least = 30 if free[a:b].all() else 70
        out += [((a + p) / 100, (a + q) / 100) for p, q in runs(free[a:b]) if q - p >= least]
    return out

def find(kit, recording, hint):
    folder = recording.parent / 'clean'; folder.mkdir(exist_ok=True); denoise(recording, folder); take = folder / 'take.wav'
    x = read_wav(folder / 'denoised.wav'); length = len(x) / RATE; loud = voiced(level(x))
    plan = dict(length=round(length, 2), shorten_pauses=True, cuts=[], words=[]); kept = [[0., length]]; now = x; heard = verbatim(now); said = {}       # the words of each cut
    if not heard: sys.exit(f'clean: no speech was recognized in {recording.name}. Is it the right recording?')
    # With a stumble gone, the rest is heard better, and Whisper can miss a repeat the first time. So listen again after cutting.
    for _ in range(4):
        new = False; spoken = [dict(word=w, start=p, end=q) for w, (p, q) in ((w, to_source(a, b, kept, loud)) for w, a, b in heard)]
        for a, b, kind, sure in find_cuts(heard):
            start, end = spoken[a]['start'], spoken[b]['end']
            if any(c['start'] < end and start < c['end'] for c in plan['cuts']): continue       # offered before
            if end - start < .2 and any(c['cut'] and start < c['end'] + .25 and c['start'] - .25 < end for c in plan['cuts']): continue    # the tail of a word that ran into it
            if sure and kind == 'repeat' and end - start < 3 and not any(FILLERS.match(plain(w[0])) for w in heard[a:b + 1]) and meant(now, heard[a:b + 1]): sure = False
            new = new or sure; number = len(plan['cuts']) + 1
            plan['cuts'].append(dict(id=number, kind=kind, start=start, end=end, cut=sure, text=' '.join(w['word'] for w in spoken[a:b + 1])))
            for w in spoken[a:b + 1]: w['cut'] = number
            said[number] = spoken[a:b + 1]
        gone = [w for w in plan['words'] if w.get('cut') and plan['cuts'][w['cut'] - 1]['cut']]      # from earlier rounds
        plan['words'] = sorted(gone + spoken, key=lambda w: w['start']); save(folder, plan)
        if not new: break
        # The pauses stay for now: Whisper needs them to tell sentences apart.
        render(folder, pauses=False); kept = json.loads((folder / 'plan.json').read_text())['kept']; now = read_wav(take); heard = verbatim(now)
    # What's left is transcribed the normal way. Those are the film's words. Whisper likes to write something that's said twice
    # only once, so the repeats that are only offered are left out while it listens. Their words are known already.
    plan = json.loads((folder / 'plan.json').read_text()); offered = [c for c in plan['cuts'] if not c['cut']]
    for c in offered: c['cut'] = True
    save(folder, plan); render(folder); plan = json.loads((folder / 'plan.json').read_text())
    sys.path.insert(0, kit)
    from voice import transcribe
    take.with_suffix('.words.json').unlink(missing_ok=True)
    hinted = join_tokens([(w, float(a), float(b)) for w, a, b in transcribe(take, hint)])
    words = [w for cut in said.values() for w in cut]
    for w, a, b in spelled(transcript(read_wav(take), WRITTEN), hinted, hint):
        a, b = to_source(a, b, plan['kept'], loud); words.append(dict(word=w, start=a, end=b))
    plan['words'] = words; ids = {c['id'] for c in offered}
    for c in plan['cuts']: c['cut'] = c['id'] not in ids
    save(folder, plan)
    if offered: render(folder); plan = json.loads((folder / 'plan.json').read_text()); words = plan['words']
    for a, b in unheard(x, plan): plan['cuts'].append(dict(id=len(plan['cuts']) + 1, kind='unclear', start=a, end=b, cut=False, text=''))
    words.sort(key=lambda w: w['start']); plan['cuts'].sort(key=lambda c: c['start']); save(folder, plan)

if __name__ == '__main__':
    if sys.argv[1] == 'find': find(sys.argv[2], Path(sys.argv[3]).resolve(), sys.argv[4] if len(sys.argv) > 4 else None)
    elif sys.argv[1] == 'takes': print(json.dumps(takes(Path(sys.argv[2]).resolve(), sys.argv[3], float(sys.argv[4]) if len(sys.argv) > 4 else None), ensure_ascii=False))
    elif sys.argv[1] == 'stutters': print(json.dumps(stutters(Path(sys.argv[2]).resolve()), ensure_ascii=False))
    else: render(Path(sys.argv[2]).resolve().parent / 'clean')
