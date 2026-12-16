"""Starts a video's film folder from a house film, with the recording and its confirmed transcript in place.

  .venv/bin/python bot/python/start_film.py <slug> --take <recording> [--from videos/_house] [--looks blueprint] [--redo]

Runs the kit's new_film.py, copies the recording to voice/take.<ext> and its word times to
voice/take.words.json, and replaces the house film's README.md and notes.md with empty ones. Mitch's own pictures (mascot.py) stay behind.
--redo starts an existing film over: it keeps voice/, out/ and notes.md and replaces everything else."""
import argparse, re, shutil, subprocess, sys
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('slug'); ap.add_argument('--take', required=True); ap.add_argument('--from', dest='house', default='videos/_house'); ap.add_argument('--looks'); ap.add_argument('--redo', action='store_true')
    a = ap.parse_args(); take = Path(a.take).expanduser().resolve(); words = take.with_suffix('.words.json')
    if not re.fullmatch(r'\d{4}-\d\d-\d\d_[a-z0-9-]+', a.slug): sys.exit(f'{a.slug} is not a video slug.')
    for f in (take, words):
        if not f.exists(): sys.exit(f'{f} does not exist.')
    film = REPO / 'videos' / a.slug; target = film
    if a.redo:
        if not (film / 'film.py').exists(): sys.exit(f'videos/{a.slug} has no film to redo.')
        target = film.with_name(a.slug + '.new'); shutil.rmtree(target, ignore_errors=True)     # swapped in below, so a failure leaves the old film alone
    command = [sys.executable, REPO / '.claude/skills/3d-animated-video/scripts/new_film.py', target, '--from', REPO / a.house, '--no-render']
    if a.looks: command += ['--looks', a.looks]
    if subprocess.run(command).returncode: sys.exit(1)      # it has already said why
    (target / 'mascot.py').unlink(missing_ok=True)
    readme = f'# {a.slug}\n\nStarted from `{a.house}`.\n'
    house = f'`{a.house}`{f", look {a.looks}" if a.looks else ""}'
    if a.redo:
        for old in film.iterdir():
            if old.name in ('voice', 'out', 'notes.md'): continue
            shutil.rmtree(old) if old.is_dir() else old.unlink()
        for new in target.iterdir():
            if new.name not in ('out', 'notes.md'): new.rename(film / new.name)
        shutil.rmtree(target); (film / 'README.md').write_text(readme)
        sys.exit(print(f'ready: videos/{a.slug} starts over from {house}. voice/ and notes.md are kept'))
    voice = film / 'voice'; voice.mkdir()
    shutil.copy2(take, voice / f'take{take.suffix}'); shutil.copy2(words, voice / 'take.words.json')
    (film / 'README.md').write_text(readme)
    (film / 'notes.md').write_text(f'# Notes: {a.slug}\n\n**House film:** {house}\n\n## Versions\n')
    print(f'ready: videos/{a.slug}, with voice/take{take.suffix} and its word times')

if __name__ == '__main__': main()
