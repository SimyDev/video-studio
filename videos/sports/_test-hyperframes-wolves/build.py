"""Writes assets/data.js: the numbers from data/stats.json, the words from voice/timing.json and the wolf outlines.
Nothing in index.html or scene.js types a stat. Run: python3 build.py"""
import json, re, pathlib
R = pathlib.Path(__file__).resolve().parent
END = 14.6
stats = json.loads((R / 'data/stats.json').read_text())['stats']
USED = ['wolves_2027_wins', 'wolves_2027_losses', 'wolves_2027_games', 'wolves_2027_win_pct', 'wolves_2027_win_pace', 'nba_season_games', 'edwards_2027_games']
words = [w[:3] for w in json.loads((R / 'voice/timing.json').read_text())['words'] if w[1] < END]
rows, row = [], []
for w in words:                                          # captions: at most 4 words or 22 letters, and a new one after a stop
    if row and (len(row) == 4 or len(' '.join(x[0] for x in row + [w])) > 22 or row[-1][0][-1] in '.,?'): rows.append(row); row = []
    row.append(w)
rows.append(row)
wolves = {}
for p in sorted((R / 'assets').glob('wolf-*.svg')):
    s = p.read_text(); box = re.search(r'viewBox="([^"]+)"', s)[1].split(); tr = re.search(r'transform="([^"]+)"', s)
    wolves[p.stem[5:]] = {'w': float(box[2]), 'h': float(box[3]), 'flip': bool(tr), 'd': ' '.join(re.findall(r'<path[^>]*?\sd="([^"]+)"', s))}
data = {'stats': {k: {x: stats[k][x] for x in ('value', 'source', 'as_of')} for k in USED}, 'words': words, 'rows': rows, 'wolves': wolves}
(R / 'assets/data.js').write_text('window.DATA=' + json.dumps(data) + ';\n')
print({k: stats[k]['value'] for k in USED}, len(rows), 'captions', {k: (v['w'], v['h'], v['flip'], len(v['d'])) for k, v in wolves.items()})
