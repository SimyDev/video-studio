"""assets/mix.wav: the owner's voice (0 to 14.6 s of the take, uncut) over an original bed. Run: ../../../.venv/bin/python sound.py (numpy)"""
import json, pathlib, subprocess, numpy as np
R = pathlib.Path(__file__).resolve().parent; SR, DUR, END = 48000, 15.0, 14.6; N = int(SR * DUR); rng = np.random.default_rng(7)
W = json.loads((R / 'voice/timing.json').read_text())['words']; ST = json.loads((R / 'data/stats.json').read_text())['stats']; v = lambda k: ST[k]['value']
at = lambda w, n=0: [x[1] for x in W if x[0].lower().startswith(w.lower())][n]
minn, num = at('Minnesota'), W[[x[0] for x in W].index('Minnesota') + 2][1]; keep, pace = at('keep'), at(str(v('wolves_2027_win_pace')))
mix = np.zeros((N, 2)); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(t0, sig, gain, pan=0.):
    i = int(t0 * SR); sig = sig[:max(0, N - i)]
    if i >= 0 and len(sig): mix[i:i + len(sig)] += gain * sig[:, None] * np.sqrt([(1 - pan) / 2 * 2, (1 + pan) / 2 * 2])
def noise(d, lo, hi): n = int(d * SR); f = np.fft.rfftfreq(n, 1 / SR); q = np.fft.rfft(rng.standard_normal(n)) * np.exp(-((np.log(np.maximum(f, 1)) - np.log((lo * hi) ** .5)) / np.log(hi / lo) * 2) ** 2); x = np.fft.irfft(q, n); return x / np.abs(x).max()
def bell(m, d=1.4): a = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * hz(m) * a) + .35 * np.sin(2 * np.pi * hz(m) * 2.76 * a) * np.exp(-a * 9) + .2 * np.sin(2 * np.pi * hz(m) * 2 * a)) * np.exp(-a * 4.2) * np.minimum(1, a * 300)
def pad(ms, d): a = np.arange(int(d * SR)) / SR; return sum(np.sin(2 * np.pi * hz(m) * (1 + e) * a + p) / (1 + .5 * i) for i, m in enumerate(ms) for e, p in ((-.0016, 0), (.0016, 1.7))) * np.minimum(1, a / .9) * np.clip((d - a) / .9, 0, 1)
def whoosh(d): a = np.linspace(0, 1, int(d * SR)); return noise(d, 250, 2600) * np.sin(np.pi * a ** .8) ** 2
def thump(): a = np.arange(int(.9 * SR)) / SR; return np.sin(2 * np.pi * (46 * a + 26 * (1 - np.exp(-a * 22)) / 22 * 2)) * np.exp(-a * 5.5)
wind = noise(DUR, 140, 900) * (.6 + .4 * np.sin(np.arange(N) / SR * 1.1)); add(0, wind, .030)
for t0, d, ch in ((0, 4.9, (45, 52, 57, 64)), (4.2, 4.0, (41, 48, 57, 60)), (7.5, 4.2, (45, 52, 60, 64)), (10.9, 4.1, (48, 55, 64, 67))): add(t0, pad(ch, d), .020)
add(at('insane') - .12, whoosh(.9), .10); add(at('without') - .05, noise(1.3, 1800, 7000) * np.linspace(1, 0, int(1.3 * SR)) ** 2, .05, .3)
add(minn - .62, whoosh(.95), .22); scale = [69, 72, 74, 76, 79, 81, 84]
wins, losses, p61, games = v('wolves_2027_wins'), v('wolves_2027_losses'), v('wolves_2027_win_pace'), v('nba_season_games')
for i in range(wins): add(minn + .12 + i * .04, bell(scale[i * 7 // wins], .8), .026, -.6 + i / wins)
for j in range(losses): add(num + .16 + j * .04, bell(57 - j % 2, .6), .022, .6)
for i in range(wins, p61, 2): k = (i - wins) / (p61 - wins); add(keep - .1 + k * (pace - keep), bell(scale[int(k * 6.99)] + 0, .7), .020, -.5 + k)
add(pace, thump(), .34); [add(pace, bell(m, 2.0), .05, q) for m, q in ((72, -.4), (76, .4), (79, 0), (84, 0))]
def vox(): raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(R / 'voice/take.wav'), '-t', str(END), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; return np.frombuffer(raw, np.float32).astype(float)
x = vox(); x[-int(.03 * SR):] *= np.linspace(1, 0, int(.03 * SR)); x *= .5 / np.abs(x).max(); env = np.convolve(np.abs(x), np.ones(4800) / 4800, 'same'); duck = np.ones(N); duck[:len(env)] = 1 - .45 * np.clip(env / .05, 0, 1)
mix *= duck[:, None]; mix[:len(x)] += x[:, None]; mix[-int(.15 * SR):] *= np.linspace(1, 0, int(.15 * SR))[:, None]
(R / 'assets').mkdir(exist_ok=True); p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(R / 'assets/mix.wav')], input=mix.astype(np.float32).tobytes(), check=True)
