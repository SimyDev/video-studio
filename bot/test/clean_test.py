"""The detector and the cutting, without the speech model: .venv/bin/python -m unittest bot/test/clean_test.py"""
import json, subprocess, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'python'))
import numpy as np
from clean import HOP, LONG_PAUSE, RATE, doubles, find_cuts, find_stutters, join_tokens, kept_steps, loose_ends, phrase_takes, read_wav, spelled, render, to_source, unheard, write_wav, voiced, level

def marked(text):
    """Runs the detector on a sentence. Sure cuts come back in [], offered ones in ()."""
    words = [(w, i * .4, i * .4 + .35) for i, w in enumerate(text.split())]; out = [w[0] for w in words]
    for a, b, _, sure in find_cuts(words): out[a] = '[('[not sure] + out[a]; out[b] += '])'[not sure]
    return ' '.join(out)

class Finding(unittest.TestCase):
    def check(self, *expected):
        for text in expected:
            with self.subTest(text): self.assertEqual(marked(text.translate(str.maketrans('', '', '[]()'))), text)
    def test_fillers(self): self.check('So [um,] it works. [Uh, er,] yes.', 'The umbrella era hums.')
    def test_stutters(self): self.check('[I,] I went to [the, uh,] the store.', '[w-] we go', '[along with the] along with the pay', '[I,] I\'ve been there.', 'to you, [and how-] and even the traffic')
    def test_meant(self): self.check('A system jumps in. In a few seconds it works.', 'It was (very) very good.', '(the more you buy,) the more you save', 'how close each driver is, how fast they can get to you, and even the traffic.', 'Yes, but not (during the trial.) During the trial they wait.')
    def test_last_take_stays(self):
        self.check('First. [The best match gets a ping on their phone.] The best match gets a ping on their phone. They can pass.',
                   '[So your dinner basically gets matched.] So your dinner gets matched with a driver. Bye.',
                   '[It goes to the next driver. It goes to the next driver.] It goes to the next driver.')
    def test_again_after_a_pause(self):
        # | is a pause of .3 s. The words are the same without it, so only the times can tell.
        def offered(text):
            words = []; at = 0.
            for w in text.split():
                if w == '|': at += .3; continue
                words.append((w, at, at + .2)); at += .2
            return [(' '.join(w[0] for w in words[a:b + 1]), sure) for a, b, _, sure in find_cuts(words)]
        self.assertEqual(offered('Houston, five and eight. | It ends, | and it ends with Detroit.'), [('It ends,', False)])
        self.assertEqual(offered('Houston, five and eight. | It ends and it ends with Detroit.'), [])
        self.assertEqual(offered('a win. | Four games, zero room | we got four games, zero room for error.'), [('Four games, zero room', False)])
        self.assertEqual(offered('The last spot belongs to Seattle and the last spot belongs to Seattle at 8-5.'), [('The last spot belongs to Seattle', True)])
        self.assertEqual(offered('They need help. | The good news is here, | and the bad news is there.'), [])
    def test_takes_of_a_phrase(self):
        def found(phrase, text): words = [(w, i, i + 1) for i, w in enumerate(text.split())]; return [' '.join(w[0] for w in words[a:b + 1]) for a, b in phrase_takes(phrase, words)]
        said = 'Houston, five and eight. It ends, and it ends with Detroit at 10-3.'
        for phrase in ('and it ends', 'it ends', 'And it ends...'): self.assertEqual(len(found(phrase, said)), 2, phrase)
        self.assertEqual(found('and it ends', said), ['It ends,', 'and it ends'])
        self.assertEqual(found('10 and 3', said), ['10-3.']); self.assertEqual(found('5-8', said), ['five and eight.'])
        self.assertEqual(found('and it was', said), []); self.assertEqual(found('and', said), ['and', 'and'])
        self.assertEqual(found('now we got step two to get', 'Now we got st- now we got step two to the, now we got step two to get to the playoffs'), ['now we got step two to', 'now we got step two to get'])
        words = [('we', 0, .2), ('got', .2, .4), ('the,', .4, .6), ('we', 1, 1.2), ('got', 1.2, 1.4), ('it', 1.4, 1.6)]
        self.assertEqual(loose_ends(phrase_takes('we got', words), words), [(0, 2), (3, 4)])
        self.assertEqual(found('the Seattle Seahawks', 'The Seattle, the Seattle Seahawk and'), ['the Seattle Seahawk'])
    def test_spelling(self):
        def line(ours, theirs, hint='How the Packers Win, DeepRed, DoorDash'): w = lambda t: [(x, i, i + 1) for i, x in enumerate(t.split())]; return ' '.join(x[0] for x in spelled(w(ours), w(theirs), hint))
        self.assertEqual(line('a system called deep red, jumps in.', 'a system called DeepRed jumps in.'), 'a system called DeepRed, jumps in.')
        self.assertEqual(line('Step 1. Win out. That is', 'Step 1, winout How the Packers Win, DeepRed, DoorDash That is'), 'Step 1. Win out. That is')
        self.assertEqual(line('It ends, and it ends with', 'And it ends with'), 'It ends, and it ends with')
        self.assertEqual(line('at ten and three.', 'at 10-4.'), 'at ten and three.')
    def test_tokens(self): self.assertEqual([w[0] for w in join_tokens([(' door', 0, 1), ('-dash', 1, 2), (' how', 2, 3), (' -', 3, 4), (' so', 4, 5)])], ['door-dash', 'how-', 'so'])

class Cutting(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory(); self.folder = Path(self.dir.name)
        # Four "words" as tones of their own pitch, at 0.5, 1.2, 1.9 and 4.0 s.
        self.x = np.zeros(int(5.5 * RATE), 'f4'); self.words = [('one', .5, 300), ('two', 1.2, 500), ('three', 1.9, 700), ('four', 4., 900)]
        for _, at, hz in self.words: t = np.arange(int(.4 * RATE)) / RATE; i = int(at * RATE); self.x[i:i + len(t)] = .2 * np.sin(2 * np.pi * hz * t)
        write_wav(self.folder / 'denoised.wav', self.x)
        self.plan = dict(length=5.5, shorten_pauses=True, cuts=[dict(id=1, kind='filler', start=1.2, end=1.6, cut=True, text='two')],
                         words=[dict(word=w, start=at, end=at + .4, **({'cut': 1} if w == 'two' else {})) for w, at, _ in self.words])
    def tearDown(self): self.dir.cleanup()
    def make(self):
        (self.folder / 'plan.json').write_text(json.dumps(self.plan)); render(self.folder)
        return json.loads((self.folder / 'plan.json').read_text()), read_wav(self.folder / 'take.wav')
    def tones(self, y):
        """Which pitches are heard, in order."""
        out = []
        for i in range(0, len(y) - 4800, 2400):
            s = np.abs(np.fft.rfft(y[i:i + 4800])); hz = round(int(s.argmax()) * 10, -2)
            if s.max() > 100 and (not out or out[-1] != hz): out.append(hz)
        return out
    def test_cut_and_pause(self):
        before = (self.folder / 'denoised.wav').read_bytes(); plan, y = self.make()
        self.assertEqual(self.tones(y), [300, 700, 900])
        self.assertEqual(len(plan['pauses']), 1); self.assertAlmostEqual(plan['pauses'][0]['seconds'], 1.7, delta=.05)
        quiet = ~voiced(level(y)); longest = run = 0
        for q in quiet: run = run + 1 if q else 0; longest = max(longest, run)
        self.assertLess(longest / 100, LONG_PAUSE); self.assertAlmostEqual(len(y) / RATE, sum(b - a for a, b in plan['kept']), delta=.05)
        self.assertEqual((self.folder / 'denoised.wav').read_bytes(), before)
    def test_undo(self):
        self.plan['cuts'][0]['cut'] = False; self.plan['shorten_pauses'] = False; plan, y = self.make()
        self.assertEqual(self.tones(y), [300, 500, 700, 900]); self.assertEqual(plan['kept'], [[0, 5.5]])
    def test_loudness(self):
        _, y = self.make(); said = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', self.folder / 'take.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        self.assertAlmostEqual(float(said.rsplit('I:', 1)[1].split()[0]), -16, delta=2); self.assertLess(np.abs(y).max(), .9)
    def test_never_cuts_everything(self):
        self.plan['cuts'] = [dict(id=1, kind='filler', start=0, end=5.5, cut=True, text='')]; self.plan['words'] = []
        with self.assertRaises(SystemExit): self.make()
    def test_times_go_back(self):
        loud = voiced(level(self.x)); kept = [[0, 1.], [1.8, 5.5]]
        self.assertEqual(to_source(.5, .9, kept, loud), (.5, .9)); self.assertEqual(to_source(1.1, 1.5, kept, loud), (1.9, 2.3))
        self.assertEqual(to_source(.95, 1.5, kept, loud), (1.8, 2.3))       # a word is never on both sides of a cut
    def test_unheard(self):
        self.assertEqual(unheard(self.x, self.plan), []); self.plan['words'] = self.plan['words'][:3]
        (a, b), = unheard(self.x, self.plan); self.assertAlmostEqual(a, 4., delta=.1); self.assertAlmostEqual(b, 4.4, delta=.1)

class Stutters(unittest.TestCase):
    def sound(self, seed, seconds):
        """Noise that changes all the time, so it's only like itself."""
        r = np.random.default_rng(seed); n = round(seconds * RATE); t = np.arange(n) / RATE; y = np.zeros(n)
        for _ in range(6): a, b = r.uniform(200, 5000, 2); y += np.sin(2 * np.pi * (a * t + (b - a) * t * t / 2 / seconds))
        return (y / 12 * np.minimum(1, np.minimum(t, seconds - t) / .01)).astype('float32')
    def test_a_sound_twice(self):
        gap = np.zeros(round(.1 * RATE), 'float32'); a, b, c = (self.sound(s, .3) for s in (1, 2, 3))
        (start, again, d), *rest = doubles(np.concatenate([gap, a, gap, b, gap, b * .7, gap, c, gap]))
        self.assertAlmostEqual(start, .5, delta=.03); self.assertAlmostEqual(again, .9, delta=.03); self.assertTrue(all(r[2] > d + .3 for r in rest), (d, rest))
    def test_sure_when_heard_twice(self):
        x = np.concatenate([self.sound(s, .5) for s in range(8)]); part = [('So', 0., .5), ('w-', .5, .7), ('we', .7, 1.), ('go', 1., 1.5)]
        one, = find_stutters(x, [part], []); self.assertEqual((one['times'], one['sure'], one['next'][0]), (1, True, 'we'))
        two, = find_stutters(x, [part, part], []); self.assertEqual(two['times'], 2)
        exact, = find_stutters(x, [part], [(.52, .71, .5)]); self.assertEqual((exact['times'], exact['start'], exact['end']), (2, .52, .71))
        only, = find_stutters(x, [], [(.52, .71, .5)]); self.assertEqual((only['kind'], only['sure']), ('stutter', False))
    def test_nothing_in_silence(self):      # Whisper writes "um, um" there
        self.assertEqual(find_stutters(np.concatenate([self.sound(1, 1.), np.zeros(RATE, 'float32')]), [[('Yes.', 0., 1.), ('um,', 1.4, 1.6), ('um,', 1.6, 1.8)]], []), [])

if __name__ == '__main__': unittest.main()
