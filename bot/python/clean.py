"""Cleans up a recording: removes background noise, finds what should be cut, and evens out the loudness.

  .venv/bin/python clean.py find <kit folder> <recording> [names to listen for]
  .venv/bin/python clean.py render <recording>

The recording itself is only ever read. Everything goes in a clean/ folder next to it:
  denoised.wav   the whole recording without background noise (DeepFilterNet)
  plan.json      the words and the cuts, in seconds of the recording. Each cut has "cut": true or false
  take.wav       what the film uses: denoised, cut, and evened out (FFmpeg loudnorm)

find does everything. render makes take.wav again after "cut" was changed in plan.json."""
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

# ---- What to cut. Works on (text, start, end) words.

FILLERS = re.compile(r'(u+[hm]+|uhm+|e+r+m*|e+h+|a+h+|h+m+|m+h*m+|mhm)$')
DOUBLED = set('that had very really no yes so bye ha far long many much never more again now well is do'.split())   # people say these twice on purpose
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
    while at < n:
        hit = None
        for size in range(min(80, n - at - 1), 0, -1):              # the longest first
            hit = look(size)
            if hit: break
        if not hit and at < n - 1:
            size = 1; w, nxt = words[left[at]][0], said[at + 1]; starts = nxt != said[at] and nxt.startswith(said[at])
            if broken(w): hit = ('restart', starts)                 # "w- we" is sure, a lone "how-" is not
            elif starts and ends(at) == ',': hit = ('restart', bool(re.fullmatch(said[at] + r"['’]\w+\W*", words[left[at + 1]][0].lower())))     # "I, I've"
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

def listen(x, prompt=None):
    small = x[:len(x) // 3 * 3].reshape(-1, 3).mean(axis=1)         # 16 kHz
    got, _ = whisper().transcribe(small, language='en', word_timestamps=True, vad_filter=False, initial_prompt=prompt, condition_on_previous_text=False)
    return [(w.word, float(w.start), float(w.end)) for s in got for w in s.words]

def verbatim(x):
    """Every word, fillers and stutters included."""
    return join_tokens([(w, p + a / 100, q + a / 100) for a, b in pieces(x) for w, p, q in listen(x[a * HOP:b * HOP], VERBATIM)])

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
    plan = dict(length=round(length, 2), shorten_pauses=True, cuts=[], words=[]); kept = [[0., length]]; now = x; heard = verbatim(now)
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
        gone = [w for w in plan['words'] if w.get('cut') and plan['cuts'][w['cut'] - 1]['cut']]      # from earlier rounds
        plan['words'] = sorted(gone + spoken, key=lambda w: w['start']); save(folder, plan)
        if not new: break
        # The pauses stay for now: Whisper needs them to tell sentences apart.
        render(folder, pauses=False); kept = json.loads((folder / 'plan.json').read_text())['kept']; now = read_wav(take); heard = verbatim(now)
    # What's left is transcribed the normal way. Those are the film's words.
    render(folder); plan = json.loads((folder / 'plan.json').read_text())
    sys.path.insert(0, kit)
    from voice import transcribe
    take.with_suffix('.words.json').unlink(missing_ok=True)
    words = [w for w in plan['words'] if w.get('cut') and plan['cuts'][w['cut'] - 1]['cut']]
    for w, a, b in transcribe(take, hint):
        a, b = to_source(float(a), float(b), plan['kept'], loud); offered = [c['id'] for c in plan['cuts'] if not c['cut'] and c['start'] <= (a + b) / 2 <= c['end']]
        words.append(dict(word=w.strip(), start=a, end=b, **({'cut': offered[0]} if offered else {})))
    plan['words'] = words
    for a, b in unheard(x, plan): plan['cuts'].append(dict(id=len(plan['cuts']) + 1, kind='unclear', start=a, end=b, cut=False, text=''))
    words.sort(key=lambda w: w['start']); save(folder, plan)

if __name__ == '__main__':
    if sys.argv[1] == 'find': find(sys.argv[2], Path(sys.argv[3]).resolve(), sys.argv[4] if len(sys.argv) > 4 else None)
    else: render(Path(sys.argv[2]).resolve().parent / 'clean')
