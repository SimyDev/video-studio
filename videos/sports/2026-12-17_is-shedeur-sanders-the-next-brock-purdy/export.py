"""Render finished films to out/. Four browser pages draw the frames, and ffmpeg gets them in order.

  python3 export.py                 the final, 1080 wide
  python3 export.py --draft         720 wide and quicker, with sound

Runs check.py first. A film with a number that cannot be traced is never rendered.
"""
import argparse, time
import check
from hyper import stage
from kit import build, duration, fps, frames, root, styles
from score import score

def export(st, draft=False):
    t0 = time.monotonic(); name = styles[st]
    wav = score(st)                       # first, so a mistake in the sound fails before the long render
    path = root / 'out' / (name + ('-draft' if draft else '') + '.mp4')
    stage()('record', **{'from': 0, 'to': frames}, fps=fps, scale=2 / 3 if draft else 1, wav=str(wav), out=str(path), crf=21 if draft else 16, preset='veryfast' if draft else 'medium', duration=duration, name=name)
    print(f'wrote {path} in {time.monotonic() - t0:.0f}s', flush=True)
    return path

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('looks', nargs='*'); ap.add_argument('--draft', action='store_true')
    a = ap.parse_args(); build(); (root / 'out').mkdir(exist_ok=True); check.main()
    for st in [styles.index(n) for n in a.looks] or range(len(styles)): export(st, a.draft)
