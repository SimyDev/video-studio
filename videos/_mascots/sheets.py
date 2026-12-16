"""One labelled sheet per mascot option: full length and face, in Clay, Blueprint and Voxel. Saves review/sheet-<n>-<name>.jpg.
sheets.py mitch renders only that one."""
import sys
from PIL import Image, ImageDraw
from fonts import face
from kit import build, styles
from shots import raw
W, H, TOP = 720, 900, 232
OPTIONS = [
    ('Kai', '20s', 'Signature: curtain-cut hair', 'Slim and tall. Purple hoodie, dark jeans, clean-shaven.', ['#7f56d9', '#2b2430', '#fff4e2']),
    ('Mitch', 'late 20s', 'Signature: boxy comb-over with a fade', 'Average build. Thin grey quarter zip, white tee, black pants.', ['#a2a4ac', '#16141a', '#fff4e2']),
    ('Minh', 'early 30s', 'Signature: bold square teal glasses', 'Lean. Teal sweater, tan chinos, neat side-swept hair.', ['#0fa3ae', '#c9a77c', '#2b2430']),
    ('Arjun', 'mid 30s', 'Signature: full beard and swept-up hair', 'Tall and broad. Green overshirt, white tee, tan chinos.', ['#3f8f4d', '#33262a', '#c9a77c']),
    ('Dan', '40s', 'Signature: orange puffer vest', 'Short and stocky. Grey hair, light stubble, grey long-sleeve.', ['#ee6a1f', '#8d909c', '#474452']),
]
build()
for i, (name, age, sign, rest, colours) in enumerate(OPTIONS):
    if sys.argv[1:] and name.lower() not in sys.argv[1:]: continue
    s = Image.new('RGB', (W * 3, TOP + H * 2), '#fbf3e4'); d = ImageDraw.Draw(s)
    d.text((48, 30), f'{i + 1}. {name}', font=face('clay', 108), fill='#272d48')
    d.text((700, 46), f'{sign}  ({age})', font=face('round', 50), fill='#272d48')
    d.text((700, 122), rest, font=face('round', 40), fill='#5b5f78')
    for c, col in enumerate(colours): d.ellipse((W * 3 - 250 + c * 72, 28, W * 3 - 190 + c * 72, 88), fill=col, outline='#272d48', width=3)
    for st, look in enumerate(styles):
        for row in (0, 1):
            s.paste(raw(st, i * 2 + row + .5, round(W * 4 / 3)).resize((W, H), Image.Resampling.LANCZOS), (st * W, TOP + row * H))
        d.text((st * W + 24, TOP + 18), look.capitalize(), font=face('round', 44), fill='white', stroke_width=4, stroke_fill='#272d48')
    p = f'review/sheet-{i + 1}-{name.lower()}.jpg'; s.save(p, quality=92); print(p)
