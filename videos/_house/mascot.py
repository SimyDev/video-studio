"""Pictures of Mitch, always from the model the films use. Saves to out/.

  ../../.venv/bin/python mascot.py looks      one sheet, full length and face, in all eight looks
  ../../.venv/bin/python mascot.py poses      one sheet with every pose, in this film's look (or: poses voxel)
  ../../.venv/bin/python mascot.py profile    a square profile picture in the default look (or: profile voxel)

It works in a temporary copy of this folder with its own small stage, so nothing here changes."""
import re, shutil, subprocess, sys, tempfile
from pathlib import Path
HERE = Path(__file__).resolve().parent
POSES = ['Standing', 'Wave', 'Point', 'Shrug', 'Surprised', 'Thinking']
STAGE = '''#pragma once
void stage(int n){
 MitchPose p;p.root={};standing(p);
 if(n==1)wave(p,1);if(n==2)pointAt(p,1,{2.4f,2.5f,2.6f});if(n==3)shrug(p,1);if(n==4)surprised(p,1);if(n==5)thinking(p,1);
 if(n==6){p.smile=.9f;p.brow=.4f;p.tilt=-.05f;p.turn=.05f;}
 mitch(p);
}
void foreground(){stage(int(timeS));}
void solo(int n){stage(n-1);}
'''
FILM = '''from kit import Shot, Cam
from brand import MASCOT
TITLE='Mitch'; SIZE=(1080,1350); FPS=24; SUPERSAMPLE=4/3; DURATION=8.; STYLES={looks!r}; SHADOW_SPAN=9
CUES={{}}; SHOTS=[Shot('all',0,cams=(Cam(),Cam()))]; CHANNELS=['beat','blink']; ATLAS=(64,64); REGIONS={{}}; MATERIALS=MASCOT; SFX=[]; FINALE=7.
'''
ART = '''import numpy as np
_blank=np.full((64,64,3),255,'uint8')
def page(st,t): return _blank,dict(beat=0.,blink=1.)
'''

def inside(job, looks):
    """Runs in the temporary copy."""
    from PIL import Image, ImageDraw
    import numpy as np, kit, shots
    from fonts import face
    from kit import C, Cam, build, native, styles, film
    from looks import LOOKS
    build()
    def shoot(look, pose, cam, w, h):
        """Like shots.raw, with the look's own set behind him."""
        st = styles.index(look); kit.OUT_W, kit.OUT_H = shots.OUT_W, shots.OUT_H = w, h; kit.camera = shots.camera = lambda st, t: (t, 0, cam)
        shots.framing = lambda c, caption: (c.width, .5, c.fy)
        return shots.raw(st, pose + .02, round(w * 4 / 3)).resize((w, h), Image.Resampling.LANCZOS)
    tall = {'PORTRAIT': .17}
    def full(look): return Cam(yaw=14, pitch=5, width=4.9, at=(0, .66 + .6 * tall.get(LOOKS[look]['form'], 0), 0), fy=.50)
    def near(look, width=2.75): return Cam(yaw=16, pitch=3, width=width, at=(0, 2.24 + tall.get(LOOKS[look]['form'], 0), 0), fy=.52)
    def label(d, x, y, s, size=40): d.text((x, y), s, font=face('round', size), fill='white', stroke_width=4, stroke_fill='#272d48')
    if job == 'looks':
        W, H = 540, 675; im = Image.new('RGB', (W * 4, H * 4)); d = ImageDraw.Draw(im)
        for i, look in enumerate(looks):
            x, y = i % 4 * W, i // 4 * H * 2
            im.paste(shoot(look, 0, full(look), W, H), (x, y)); im.paste(shoot(look, 0, near(look), W, H), (x, y + H)); label(d, x + 18, y + 12, look.capitalize())
    elif job == 'poses':
        W, H = 720, 820; im = Image.new('RGB', (W * 3, H * 2)); d = ImageDraw.Draw(im)
        for i, name in enumerate(POSES):
            c = Cam(yaw=8, pitch=5, width=3.9, at=(.12, 1.55 + tall.get(LOOKS[looks[0]]['form'], 0), 0), fy=.50)
            x, y = i % 3 * W, i // 3 * H; im.paste(shoot(looks[0], i, c, W, H), (x, y)); label(d, x + 20, y + 14, name)
    else:
        im = shoot(looks[0], 6, near(looks[0], 2.75), 1080, 1080)
    im.save(sys.argv[3], quality=94)

def main():
    job = sys.argv[1] if len(sys.argv) > 1 else ''
    if job not in ('looks', 'poses', 'profile'): sys.exit(__doc__)
    if len(sys.argv) > 4 and sys.argv[4] == 'inside': return inside(job, sys.argv[2].split(','))
    from brand import DEFAULT_LOOK, LOOKS
    looks = LOOKS if job == 'looks' else [sys.argv[2]] if len(sys.argv) > 2 else [DEFAULT_LOOK]
    if not set(looks) <= set(LOOKS): sys.exit(f'Looks: {", ".join(LOOKS)}')
    out = HERE / 'out' / f'mitch-{job}{"" if job == "looks" or looks == [DEFAULT_LOOK] else "-" + looks[0]}.{"png" if job == "profile" else "jpg"}'; out.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='mitch-') as tmp:
        t = Path(tmp) / 'stage'; shutil.copytree(HERE, t, ignore=shutil.ignore_patterns('*.so', 'out', 'review', 'voice', '__pycache__', 'film.gen.hpp', '*.md'))
        (t / 'scene.hpp').write_text(STAGE); (t / 'film.py').write_text(FILM.format(looks=looks)); (t / 'art.py').write_text(ART)
        e = (t / 'engine.cpp').read_text(); (t / 'engine.cpp').write_text(re.sub(r'#include "toybox.hpp".*\n', '', e))
        subprocess.run([sys.executable, t / 'mascot.py', job, ','.join(looks), out, 'inside'], cwd=t, check=True)
    print(out)

if __name__ == '__main__': main()
