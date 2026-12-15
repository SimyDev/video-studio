"""Tile every look in film.STYLES into one synchronized video, out/compare.mp4, with name labels.
Audio comes from the first look. Uses final films when all exist, drafts otherwise."""
import subprocess, sys
from PIL import Image, ImageDraw
from fonts import face
from kit import OUT_H, OUT_W, duration, root, styles

def compare():
    n = len(styles); assert n > 1, 'add at least two looks to film.STYLES'
    cols = 2 if n <= 4 and OUT_H >= OUT_W else (4 if OUT_H >= OUT_W else 2); rows = -(-n // cols)
    tw = 540 if OUT_H >= OUT_W else 960; th = round(tw * OUT_H / OUT_W / 2) * 2
    im = Image.new('RGBA', (cols * tw, rows * th)); d = ImageDraw.Draw(im)
    for i, s in enumerate(styles):
        x, y = i % cols * tw + 30, i // cols * th + th - 70; f = face('grotesk', 25); w = f.getlength(s.capitalize()) + 36
        d.rounded_rectangle((x, y - 32, x + w, y + 14), 9, fill=(13, 16, 21, 229), outline=(248, 247, 243, 80)); d.text((x + 18, y), s.capitalize(), font=f, anchor='ls', fill='white')
    (root / 'review').mkdir(exist_ok=True); label = root / 'review' / 'labels.png'; im.save(label)
    kind = next((k for k in ('', '-draft') if all((root / 'out' / f'{s}{k}.mp4').exists() for s in styles)), None)
    if kind is None: sys.exit('Export every look first: python3 export.py, or python3 export.py --draft')
    if kind: print('comparing drafts')
    ins = sum((['-i', str(root / 'out' / f'{s}{kind}.mp4')] for s in styles), [])
    g = ''.join(f'[{i}:v]scale={tw}:{th}:flags=lanczos,setsar=1[v{i}];' for i in range(n))
    g += ''.join(f'[v{i}]' for i in range(n)) + f'xstack=inputs={n}:fill=black:layout=' + '|'.join(f'{i % cols * tw}_{i // cols * th}' for i in range(n)) + f'[c];[c][{n}:v]overlay=0:0,format=yuv420p[v]'
    out = root / 'out' / 'compare.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-i', str(label), '-filter_complex', g, '-map', '[v]', '-map', '0:a:0', '-c:v', 'libx264', '-preset', 'fast', '-crf', '16',
                    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'copy', '-t', str(duration), '-movflags', '+faststart', str(out)], check=True)
    print('wrote', out)
if __name__ == '__main__': compare()
