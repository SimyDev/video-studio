"""Original stereo music and effects, synthesized at 48 kHz. Cuts come from film.SHOTS and effects
from film.SFX, so retiming the film retimes the sound. Run it alone first: python3 score.py

Effects for film.SFX, each (kind, seconds, options). pan runs -1 left to 1 right.
  click     gain pitch pan           shutter, switch, lid, key press
  tap       gain pitch pan           soft object landing on wood or cloth
  whoosh    dur gain pan             camera move, page turn, something sliding through air
  slide     dur gain pan             paper or a prop dragged over a table
  scribble  dur gain pan             pen strokes
  pop       gain pitch pan           something appears
  chime     gain pitch pan           success, two notes
  step      gain pan                 footstep
  hum       dur gain pitch pan       motor, appliance
"""
import re, subprocess, sys
import numpy as np
from kit import duration, ends, film, root, starts, styles, voice
RATE = 48000
TAU = 2 * np.pi
def hz(n): return 440 * 2 ** ((n - 69) / 12)          # MIDI note to frequency
def sn(x): return np.sin(TAU * x)

# Chords cycle through the shots, low note first. The last entry is the closing chord.
CHORDS = {
 'sports-data': [(45, 57, 60, 64), (41, 57, 60, 65), (48, 60, 64, 67), (43, 59, 62, 67), (45, 60, 64, 69)],
 'graphite': [(45, 52, 59, 64), (47, 54, 59, 66), (50, 57, 62, 66), (52, 59, 64, 68), (45, 57, 64, 69)],
 'clay': [(48, 60, 64, 67), (50, 62, 65, 69), (53, 60, 65, 69), (55, 62, 67, 71), (48, 64, 67, 72)],
 'blueprint': [(43, 55, 67, 74), (45, 57, 69, 76), (48, 60, 72, 79), (50, 62, 74, 81), (43, 67, 74, 79)],
 'print': [(42, 54, 61, 66), (44, 56, 63, 68), (47, 54, 63, 66), (49, 56, 61, 68), (42, 61, 66, 73)],
 'riviera': [(48, 64, 67, 71, 74), (45, 60, 64, 67, 72), (41, 57, 60, 64, 67), (43, 59, 62, 65, 69), (48, 64, 67, 71, 76)],
 'voxel': [(50, 57, 62, 66, 69), (47, 54, 59, 62, 66), (43, 50, 55, 59, 62), (45, 52, 57, 61, 64), (50, 62, 66, 69, 74)],
 'woodshop': [(57, 64, 69, 73), (52, 59, 64, 68), (54, 61, 66, 69), (50, 57, 62, 66), (57, 64, 69, 81)],
 'deco': [(43, 59, 62, 66, 69), (40, 55, 59, 62, 66), (45, 60, 64, 67, 71), (38, 54, 60, 64, 69), (43, 59, 64, 66, 69)],
}
# attack seconds, decay seconds, then overtones as (ratio, level, decay rate)
VOICE = {
 'sports-data': (.004, .17, [(2.001, .30, 7), (3, .16, 14)]),                      # short plucked synth
 'graphite': (.027, 1.2, [(2.001, .19, 6), (3, .13, 13)]),
 'clay': (.007, .33, [(2.001, .44, 6), (3, .13, 13)]),
 'blueprint': (.009, .22, [(2.001, .10, 6), (4, .20, 18)]),
 'print': (.006, .26, [(2.001, .33, 6), (5.1, .10, 30)]),
 'riviera': (.004, .50, [(2.002, .38, 3), (3.006, .17, 4), (5.009, .073, 7)]),   # nylon guitar
 'voxel': (.002, .10, [(2, .22, 2)]),                                              # chip lead
 'woodshop': (.0025, .25, [(2.973, .55, 10), (4.055, .23, 23)]),                  # marimba
 'deco': (.009, .55, [(.9987, .21, 0), (2.005, .27, 3), (3.002, .12, 5)]),        # felt piano
}
BEATS = {'sports-data': .52, 'graphite': 1.15, 'clay': .81, 'blueprint': .6, 'print': .75, 'riviera': .74, 'voxel': .65, 'woodshop': .84, 'deco': .9}

def score(st):
    look = styles[st]
    chords = CHORDS.get(look, CHORDS['graphite']); attack, decay, partials = VOICE.get(look, VOICE['graphite'])
    total = int(RATE * duration); rng = np.random.default_rng(803 + st); music, fx = np.zeros((total, 2)), np.zeros((total, 2)); bus = music
    def add(at, length, wave_fn, pan=0.):
        i = max(0, int(at * RATE)); j = min(total, i + round(length * RATE))
        if j - i < 8: return
        a = np.arange(j - i) / RATE
        sig = wave_fn(a) * np.minimum(1, a * 2200) * np.clip((a[-1] - a) * 125, 0, 1)   # no clicks at the ends
        bus[i:j] += sig[:, None] * np.sqrt([1 - pan, 1 + pan])
    def note(at, midi, gain, dec=None, pan=0.):
        f = hz(midi); dec = dec or decay
        def tone(a):
            ph = f * a + .03 * (1 - np.exp(-58 * a)); s = sn(ph)
            for ratio, level, fall in partials: s = s + level * sn(ph * ratio) * np.exp(-fall * a)
            if look == 'voxel': s = np.tanh(4 * s) / 1.2
            return gain * s * (1 - np.exp(-a / attack)) * np.exp(-a / dec)
        add(at, dec * 5, tone, pan)
    def band(n, lo, hi):   # cheap band-pass: the difference of two moving averages
        x = rng.normal(size=n)
        return np.convolve(x, np.ones(lo) / lo, 'same') - np.convolve(x, np.ones(hi) / hi, 'same')
    def air(at, dur, gain, pan=0., lo=10, hi=65): add(at, dur, lambda a: gain * band(len(a), lo, hi) * np.sin(np.pi * a / dur) ** 2, pan)
    def click(at, gain=.08, pitch=450, pan=0.):
        def f(a): return gain * (.25 * np.exp(-140 * a) * rng.normal(size=len(a)) + np.exp(-49 * a) * (sn(pitch * a + .36 * (1 - np.exp(-270 * a))) + .32 * sn(pitch * 2.22 * a)) + .21 * np.exp(-117 * a) * sn(pitch * 3.8 * a))
        add(at, .115, f, pan)

    # Music: one phrase per bar, at least one bar per shot, each shot moves to the next chord.
    beat = BEATS.get(look, .8); finale = min(film.FINALE, duration - .3)
    for k, (a, b) in enumerate(zip(starts, ends)):
        bars = max(1, round((b - a) / (beat * 2.4))); length = (b - a) / bars
        for r in range(bars):
            at = a + r * length; ch = chords[k % (len(chords) - 1)]
            if at > finale - .35: break
            soft = 1 if r == 0 else .72
            def play(dt, n, g, dec=None, pan=0.):
                if at + dt < min(at + length - .04, finale - .12): note(at + dt, n, g * soft, dec, pan)
            if look == 'sports-data':        # a kick on the beat, a bass note, and short chords off the beat
                for i in range(max(1, int(length / beat + .5))):
                    if at + i * beat > finale - .3: break
                    add(at + i * beat, .2, lambda a: .17 * sn(46 * a + 1.9 * (1 - np.exp(-34 * a))) * np.exp(-a * 17)); play(i * beat, ch[0] - 12, .07, .16)
                    air(at + (i + .5) * beat, .045, .03, .2, 3, 9)
                    for j, n in enumerate(ch[1:]): play((i + .5) * beat, n, .034, .11, (j - 1) * .3)
            elif look in ('riviera', 'deco'):
                for i, n in enumerate(ch): play(i * (.057 if look == 'riviera' else .02), n, .10 / (1 + .3 * i), decay * (1.35 if i == 0 else 1), -.24 + .12 * i)
                for i in range(3): play(beat + i * .2, ch[-1 - i], .048, .28, .17 - .1 * i)
                air(at + beat * .42, .16, .028 if look == 'riviera' else .05, -.35); air(at + beat * 1.2, .15, .025, .33)
            elif look == 'voxel':
                for i, n in enumerate(ch): play(i * .074, n + (12 if i else 0), .046, .084, (i - 2) * .12)
                for i in range(3): play(.425 + i * .326, ch[0] - 12 + (i % 2) * 7, .11, .176, .04); play(.56 + i * .326, ch[1 + i] + 12, .021, .087, -.14)
            elif look == 'woodshop':
                for i, n in enumerate(ch): play(.143 * i, n, .088 - i * .011, .229, .18 * (-1) ** i)
                play(beat, ch[0] - 12, .12, .286, -.17); play(beat * 1.33, ch[1], .054, .223, .21)
            elif look == 'graphite':
                for i, n in enumerate(ch): play(i * .066, n, .07 - .012 * i, None, (i - 1) * .25)
                play(beat, ch[-1] + 12, .03, .5, .21)
            elif look == 'blueprint':
                play(0, ch[0], .075, .74, -.1)
                for i in range(6): play(.07 + i * beat * .33, ch[1 + i % 3], .032 if i else .045, .13, .25 * (-1) ** i)
            elif look == 'print':
                play(0, ch[0], .135, .43, .08); play(.287, ch[1], .06, .165, -.31); play(beat, ch[2], .05, .29, .16)
                air(at + .48, .155, .041, .23); air(at + .86, .155, .041, .23)
            else:
                for i, n in enumerate(ch): play(.162 * i, n, .09 - i * .013, None, (i - 1) * .25)
                play(beat, ch[2], .044, .28, -.25); play(beat * 1.27, ch[3] + 12, .03, .24, .25)
    for i, n in enumerate(chords[-1]): note(finale + i * .05, n, .10 / (1 + .25 * i), decay * 1.4, -.2 + .1 * i)
    note(finale + .18, chords[-1][-1] + 12, .04, decay, .2)

    # Effects
    def effect(kind, at, dur=.3, gain=None, pitch=None, pan=0.):
        g = lambda d: d if gain is None else gain
        p = lambda d: d if pitch is None else pitch
        if kind == 'click': click(at, g(.08), p(450), pan)
        elif kind == 'tap': click(at, g(.10), p(240), pan); air(at, .09, g(.10) * .5, pan, 14, 90)
        elif kind == 'whoosh': air(at, dur, g(.05), pan, 14, 120)
        elif kind == 'slide': air(at, dur, g(.085), pan); air(at + dur * .6, dur * .4, g(.085) * .7, pan)
        elif kind == 'pop': add(at, .16, lambda a: g(.09) * sn(p(520) * a * (1 + 2.2 * a)) * np.exp(-a * 26), pan)
        elif kind == 'chime':
            f = p(hz(chords[-1][-1] + 12))
            for i, r in enumerate((1, 1.5)): add(at + i * .13, 1.1, lambda a, r=r: g(.07) * (sn(f * r * a) + .2 * sn(f * r * 2.76 * a) * np.exp(-9 * a)) * np.exp(-a * 4.2), .15 - .3 * i)
        elif kind == 'step': click(at, g(.07), p(150), pan); air(at, .07, g(.07) * .8, pan, 6, 60)
        elif kind == 'hum': add(at, dur, lambda a: g(.03) * (sn(p(98) * a) + .5 * sn(p(98) * 2.01 * a) + .25 * sn(p(98) * 3 * a)) * np.sin(np.pi * np.clip(a / dur, 0, 1)) ** .4, pan)
        elif kind == 'scribble':
            add(at, dur, lambda a: g(.092) * 1.4 * band(len(a), 5, 27) * (.55 + .37 * sn(11 * a + .54 * sn(2 * a)) + .14 * sn(27 * a)) * np.sin(np.pi * np.clip(a / dur, 0, 1)) ** .7, pan)
        else: raise ValueError(f'unknown effect {kind!r} in film.SFX')
    bus = fx
    for kind, at, options in film.SFX: effect(kind, at, **options)

    rms = lambda x: float(np.sqrt(np.mean(x ** 2)))
    if look in ('clay', 'riviera', 'woodshop', 'graphite', 'deco'):     # small room
        for x in (music, fx): dry = x.copy(); x[5174:] += .14 * dry[:-5174, ::-1]; x[7820:] += .10 * dry[:-7820]
    unit = .104 / max(1e-6, rms(music + fx)); assert rms(music) > 1e-6, 'score is silent'
    music *= unit; fx *= unit
    if voice and voice.recorded:                                         # narration leads, music steps back under it
        v = voice.track()[:total]; v = np.pad(v, (0, total - len(v))); hop = RATE // 100; n = total // hop + 1
        e = np.sqrt(np.mean(np.pad(v, (0, n * hop - total)).reshape(n, hop) ** 2, axis=1)); loud = e > e.max() * .06
        v = v * (.13 / max(1e-6, float(np.sqrt(np.mean(e[loud] ** 2))))); duck = np.zeros(n); d = 0.
        ahead = np.convolve(loud, np.ones(17), 'full')[16:16 + n] > 0      # starts .16 s early, so the first word is clear
        for i in range(n): d += ((1. if ahead[i] else 0.) - d) * (.16 if ahead[i] else .022); duck[i] = d
        duck = np.interp(np.arange(total), np.arange(n) * hop, duck)[:, None]
        mixdown = music * getattr(film, 'MUSIC', .5) * (1 - .62 * duck) + fx * .62 * (1 - .25 * duck) + v[:, None]
    else: mixdown = music + fx
    tail = np.minimum(1, np.arange(total)[::-1] / (RATE * .18)); mixdown *= tail[:, None]
    return master(mixdown, root / 'out' / f'{look}.wav', -14 if voice and voice.recorded else -16)

def loudness(args, data=None):
    log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *args, '-af', 'ebur128', '-f', 'null', '-'], input=data, capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', log)[-1])

def master(x, path, target):
    """Set integrated loudness to target LUFS with peaks held under -1.5 dB."""
    path.parent.mkdir(exist_ok=True); data = x.astype('<f4').tobytes(); src = ['-f', 'f32le', '-ar', str(RATE), '-ac', '2', '-i', 'pipe:0']
    gain = target - loudness(src, data)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *src, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.84:attack=4:release=70:level=false', '-c:a', 'pcm_s16le', str(path)], input=data, check=True)
    return path

if __name__ == '__main__':
    for st in [styles.index(n) for n in sys.argv[1:]] or range(len(styles)): print(score(st))
