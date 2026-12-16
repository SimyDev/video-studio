"""Makes the house film for a look from the default one. The bot runs it the first time a video uses the look.

  .venv/bin/python bot/python/house_film.py <look>

Copies videos/_house to videos/_house-<look>, voice included, and sets the look. Nothing else is different yet."""
import shutil, subprocess, sys
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]

def main():
    if len(sys.argv) != 2 or not sys.argv[1].isalpha(): sys.exit(__doc__)
    look = sys.argv[1]; house = REPO / 'videos/_house'; target = house.with_name(f'_house-{look}'); new = house.with_name(f'.house-{look}.new')
    if target.exists(): sys.exit(f'videos/{target.name} already exists.')
    shutil.rmtree(new, ignore_errors=True)      # renamed below, so a failure never leaves half a house film
    if subprocess.run([sys.executable, REPO / '.claude/skills/3d-animated-video/scripts/new_film.py', new, '--from', house, '--looks', look, '--no-render']).returncode: sys.exit(1)
    if (house / 'voice').exists(): shutil.copytree(house / 'voice', new / 'voice')
    (new / 'README.md').write_text(f'''# House film: {look}

The same film as `videos/_house`, in the {look} look. Every piece and call in `videos/_house/README.md` is here too.
Mitch and the captions (`mitch.hpp`, `brand.py`, `lettering.py`) have to stay the same as in `videos/_house`.
''')
    (new / 'notes.md').write_text(f'''# Notes: {target.name}

Copied from `videos/_house`, with only the look changed. Nobody has tuned it for {look} yet, so check every model and caption that a video takes from it.

## Versions
''')
    new.rename(target); print(f'ready: videos/{target.name}')

if __name__ == '__main__': main()
