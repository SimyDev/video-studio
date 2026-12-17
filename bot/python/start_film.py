"""Starts a video's film folder from a house film, with the recording and its confirmed transcript in place.

  .venv/bin/python bot/python/start_film.py <slug> --take <recording> [--from videos/_house] [--looks blueprint] [--style pixel-arcade] [--redo]

The folder goes next to the house film, so the house film decides the channel. Runs the kit's new_film.py (a flat 2D house
film has nothing for it, and is copied), copies the recording to voice/take.<ext> and its word times to
voice/take.words.json, and replaces the house film's README.md and notes.md with empty ones. Mitch's own pictures (mascot.py) stay behind.
--style starts from the code of a saved style, styles/<name>/files, and the house film only decides the channel. Mitch and the
captions of a 3D film still come from videos/_house.
--redo starts an existing film over: it keeps voice/, data/, looks/, out/ and notes.md and replaces everything else."""
import argparse, json, re, shutil, subprocess, sys
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('slug'); ap.add_argument('--take', required=True); ap.add_argument('--from', dest='house', default='videos/_house'); ap.add_argument('--looks'); ap.add_argument('--style'); ap.add_argument('--redo', action='store_true')
    a = ap.parse_args(); take = Path(a.take).expanduser().resolve(); words = take.with_suffix('.words.json')
    if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]*', a.slug): sys.exit(f'{a.slug} is not a video slug.')
    for f in (take, words):
        if not f.exists(): sys.exit(f'{f} does not exist.')
    house_dir = (REPO / a.house).resolve(); flat = (house_dir / 'film.py').exists() and not (house_dir / 'scene.hpp').exists()
    source = house_dir
    if a.style:
        source = REPO / 'styles' / a.style / 'files'
        if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', a.style) or not (source / 'film.py').exists(): sys.exit(f'there is no saved style called {a.style}.')
        made_for = json.loads((source.parent / 'source.json').read_text())['channel']; films = json.loads((REPO / f'channels/{made_for}.json').read_text())['films']
        if (REPO / films).resolve() != house_dir.parent: sys.exit(f'{a.style} is a style for {made_for} videos.')
    film = house_dir.parent / a.slug; target = film; shown = film.relative_to(REPO)
    if a.redo:
        if not (film / 'film.py').exists(): sys.exit(f'{shown} has no film to redo.')
        target = film.with_name(a.slug + '.new'); shutil.rmtree(target, ignore_errors=True)     # swapped in below, so a failure leaves the old film alone
    if flat:
        # Its stats and the looks to pick from may already be there. Anything else means that a film was started.
        if target.exists() and any(f.name not in ('data', 'looks', 'out') for f in target.iterdir()): sys.exit(f'{shown} is not empty. Choose a new folder.')
        shutil.copytree(source, target, dirs_exist_ok=True, ignore=shutil.ignore_patterns('out', 'review', 'voice', 'data', 'looks', '__pycache__'))
        (target / 'out').mkdir(exist_ok=True); (target / 'review').mkdir()
    command = [sys.executable, REPO / '.claude/skills/3d-animated-video/scripts/new_film.py', target, '--from', source, '--no-render']
    if a.looks: command += ['--looks', a.looks]
    if not flat and subprocess.run(command).returncode: sys.exit(1)      # it has already said why
    (target / 'mascot.py').unlink(missing_ok=True)
    if a.style and not flat:
        for name in ('mitch.hpp', 'brand.py', 'lettering.py'): shutil.copy2(house_dir / name, target / name)
    readme = f'# {a.slug}\n\nStarted from {f"the saved style `styles/{a.style}`" if a.style else f"`{a.house}`"}.\n'
    house = f'`{a.house}`{f", look {a.looks}" if a.looks else ""}{f", saved style {a.style}" if a.style else ""}'
    if a.redo:
        for old in film.iterdir():
            if old.name in ('voice', 'data', 'looks', 'out', 'notes.md'): continue
            shutil.rmtree(old) if old.is_dir() else old.unlink()
        for new in target.iterdir():
            if new.name not in ('out', 'notes.md'): new.rename(film / new.name)
        shutil.rmtree(target); (film / 'README.md').write_text(readme)
        sys.exit(print(f'ready: {shown} starts over from {house}. voice/ and notes.md are kept'))
    voice = film / 'voice'; voice.mkdir()
    shutil.copy2(take, voice / f'take{take.suffix}'); shutil.copy2(words, voice / 'take.words.json')
    (film / 'README.md').write_text(readme)
    (film / 'notes.md').write_text(f'# Notes: {a.slug}\n\n**House film:** {house}\n\n## Versions\n')
    print(f'ready: {shown}, with voice/take{take.suffix} and its word times')

if __name__ == '__main__': main()
