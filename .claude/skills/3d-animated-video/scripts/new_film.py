#!/usr/bin/env python3
"""Start a film project from the starter kit.

  python3 new_film.py <new folder> [--looks clay,voxel] [--size 1080x1920]
  python3 new_film.py <new folder> --from <earlier film>     keeps its cast, props, palette, looks and size

Checks the toolchain, copies assets/starter, sets the looks and size, builds the engine and renders
a contact sheet of the demo so you know the machine can render before you change anything."""
import argparse, re, shutil, subprocess, sys
from pathlib import Path
KIT = Path(__file__).resolve().parent.parent / 'assets' / 'starter'

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('folder'); ap.add_argument('--looks'); ap.add_argument('--size'); ap.add_argument('--from', dest='source', help='an earlier film folder to continue from')
    ap.add_argument('--no-render', action='store_true', help='copy and configure only')
    a = ap.parse_args(); dest = Path(a.folder).expanduser().resolve()
    source = Path(a.source).expanduser().resolve() if a.source else KIT
    if not (source / 'film.py').exists() or not (source / 'scene.hpp').exists(): sys.exit(f'{source} is not a film made with this kit.')
    problems = []
    if not (shutil.which('clang++') or shutil.which('g++')): problems.append('C++17 compiler. macOS: xcode-select --install. Debian: apt install g++')
    if not shutil.which('ffmpeg') or not shutil.which('ffprobe'): problems.append('FFmpeg with ffprobe. macOS: brew install ffmpeg. Debian: apt install ffmpeg')
    elif 'libx264' not in subprocess.run(['ffmpeg', '-hide_banner', '-encoders'], capture_output=True, text=True).stdout: problems.append('an FFmpeg build that includes libx264')
    for mod, pip in (('numpy', 'numpy'), ('PIL', 'pillow')):
        try: __import__(mod)
        except ImportError: problems.append(f'Python package {pip}: {sys.executable} -m pip install {pip}')
    if problems: sys.exit('Missing:\n  ' + '\n  '.join(problems))
    if dest.exists() and any(dest.iterdir()): sys.exit(f'{dest} is not empty. Choose a new folder.')
    skip = shutil.ignore_patterns('*.so', 'out', 'review', 'voice', '__pycache__', 'film.gen.hpp', '.DS_Store')
    if not (source / 'kit.py').exists(): shutil.copytree(KIT, dest, dirs_exist_ok=True, ignore=skip)   # shipped examples hold only the film's own files
    shutil.copytree(source, dest, dirs_exist_ok=True, ignore=skip)
    film = dest / 'film.py'; s = film.read_text()
    if a.size: w, h = map(int, a.size.lower().split('x')); s = re.sub(r'^SIZE = \(\d+, \d+\)', f'SIZE = ({w}, {h})', s, flags=re.M)
    if a.looks: s = re.sub(r"^STYLES = \[.*?\]", f"STYLES = {[k.strip() for k in a.looks.split(',') if k.strip()]}", s, flags=re.M)
    film.write_text(s); (dest / 'out').mkdir(exist_ok=True); (dest / 'review').mkdir(exist_ok=True)
    print('created', dest)
    if not a.no_render: subprocess.run([sys.executable, 'review.py', 'stills'], cwd=dest, check=True)

if __name__ == '__main__': main()
