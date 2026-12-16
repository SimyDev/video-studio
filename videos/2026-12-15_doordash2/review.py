"""Contact sheets for looking at the film before and after the full render. Saves to review/.

  python3 review.py stills            start, middle and end of every shot, one row per look
  python3 review.py stills --raw      same without captions
  python3 review.py cuts              the last frame before and first frame after every cut
  python3 review.py shot done         four large frames of one shot, to judge faces, hands and contact
  python3 review.py strip 2.0 3.5     eight frames across a time range, to judge one movement
  python3 review.py frame 2.4         one full-size frame per look
  python3 review.py turn 1            solo(1) from scene.hpp seen from eight sides
Add a look name to limit any of them, for example: python3 review.py strip 2.0 3.5 clay
"""
import os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
from fonts import face
from kit import Cam, OUT_H, OUT_W, build, duration, ends, fps, root, shots, starts, styles
from lettering import draw
from shots import raw
OUT = root / 'review'

def sheet(rows, name, width):
    """rows is a list of lists of (image, note)."""
    h = round(width * rows[0][0][0].height / rows[0][0][0].width)
    s = Image.new('RGB', (width * max(map(len, rows)), h * len(rows)), '#111')
    d = ImageDraw.Draw(s)
    for r, row in enumerate(rows):
        for c, (im, note) in enumerate(row):
            s.paste(im.resize((width, h), Image.Resampling.LANCZOS), (c * width, r * h))
            d.text((c * width + 6, r * h + h - 18), note, font=face('mono', 12), fill='white', stroke_width=2, stroke_fill='black')
    OUT.mkdir(exist_ok=True); path = OUT / name; s.save(path, quality=93); print(path)

def main(argv):
    captions = '--raw' not in argv; argv = [a for a in argv if a != '--raw']
    chosen = [a for a in argv if a in styles]; argv = [a for a in argv if a not in styles]
    picked = [i for i, s in enumerate(shots) if s.name in argv[1:]]; argv = argv[:1] + [a for a in argv[1:] if a not in [s.name for s in shots]]
    looks = [styles.index(n) for n in chosen] or list(range(len(styles)))
    kind = argv[0] if argv else 'stills'
    try: nums = [float(a) for a in argv[1:]]
    except ValueError: sys.exit(f'Not a shot, look or number: {argv[1:]}. Shots: {", ".join(s.name for s in shots)}')
    build(); dt = 1 / fps; tall = OUT_H > OUT_W; small = 270 if tall else 480
    if kind == 'stills': times = [t for a, b in zip(starts, ends) for t in (a + .02, (a + b) / 2, b - dt)]
    elif kind == 'cuts': times = [t for a in starts[1:] for t in (a - dt, a + dt)]
    elif kind == 'shot':
        if not picked: sys.exit('Name a shot: ' + ', '.join(s.name for s in shots))
        times = [starts[i] + .02 + (ends[i] - dt - starts[i] - .02) * k / 3 for i in picked for k in range(4)]; small = 480 if tall else 640
    elif kind == 'strip': times = [nums[0] + (nums[1] - nums[0]) * i / 7 for i in range(8)]
    elif kind == 'frame':
        for st in looks:
            OUT.mkdir(exist_ok=True); p = OUT / f'frame-{styles[st]}-{nums[0]}.png'; draw(st, nums[0], OUT_W, captions).save(p); print(p)
        return
    elif kind == 'turn':
        n = int(nums[0]) if nums else 1
        rows = [[(raw(st, .5, 360, solo=n, cam=Cam(yaw=a, pitch=8, width=nums[1] if len(nums) > 1 else 3.6, at=(0, nums[2] if len(nums) > 2 else .3, 0), fy=.5)), f'{styles[st]} yaw {a}')
                 for a in range(0, 360, 45)] for st in looks]
        return sheet(rows, f'turn-{n}.jpg', 240 if tall else 320)
    else: sys.exit(__doc__)
    w = small * 2
    with ThreadPoolExecutor(1) as ex:   # the engine keeps one global frame, so one thread per process
        rows = [[(im, f'{styles[st]} {t:.2f}') for im, t in zip(ex.map(lambda t: draw(st, t, w, captions), times), times)] for st in looks]
    per = {'stills': 9, 'shot': 4}.get(kind, 8)
    for old in OUT.glob(f'{kind}*.jpg'): old.unlink()        # sheets from before the last change mislead
    rows = [r[i:i + per] for i in range(0, len(times), per) for r in rows]   # long films wrap onto more rows and sheets
    for i in range(0, len(rows), 4): sheet(rows[i:i + 4], f'{kind}{"" if len(rows) <= 4 else i // 4}.jpg', small)

if __name__ == '__main__': main(sys.argv[1:])
