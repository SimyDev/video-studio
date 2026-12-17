"""Checks a film of a channel that has to prove its numbers, before the bot renders it.

  .venv/bin/python bot/python/check_film.py <film folder> --sponsor <name or none>

The checks are in the film folder, where the AI that made the film works too. So this first makes sure that every file it
took from the house film is still a version the house film has or had (film.py, look.py and world.js are the film's own), and that the sponsor is the one the owner asked for.
A film with a world.js comes from _house-hyper, and any other from _house.
Then it runs the film's own check (kit.py)."""
import ast, subprocess, sys
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]
LATER = {'looks.py', 'texture.py'}      # films from before these have none. Nothing in them checks a film

def main():
    if len(sys.argv) != 4 or sys.argv[2] != '--sponsor': sys.exit(__doc__)
    film = (REPO / sys.argv[1]).resolve(); hyper = (film / 'world.js').exists(); house = film.parent / ('_house-hyper' if hyper else '_house'); want = None if sys.argv[3] == 'none' else sys.argv[3]
    git = lambda *a: subprocess.run(['git', '-C', REPO, *a], capture_output=True, text=True).stdout.split()
    changed = []
    for ours in sorted([*house.glob('*.py'), *house.glob('*.js')]):
        theirs = film / ours.name
        if ours.name in ('film.py', 'look.py', 'world.js') or (ours.name in LATER and not theirs.exists()): continue
        if theirs.is_file() and theirs.read_bytes() == ours.read_bytes(): continue
        # An older film has an older version, which is in the house film's history.
        known = set(git('log', '--format=', '--raw', '--no-abbrev', '--', str(ours.relative_to(REPO)))) if theirs.is_file() else set()
        if not theirs.is_file() or git('hash-object', str(theirs))[0] not in known: changed.append(ours.name)
    if changed: sys.exit(f'{", ".join(changed)} in {sys.argv[1]} {"is" if len(changed) == 1 else "are"} not the house film\'s. New components go in a file of their own, such as extra.py')
    is_set = next((ast.literal_eval(n.value) for n in ast.parse((film / 'film.py').read_text()).body if isinstance(n, ast.Assign) and getattr(n.targets[0], 'id', '') == 'SPONSOR'), None)
    if is_set != want: sys.exit(f'film.py has SPONSOR = {is_set!r}, but the owner asked for {want!r}')
    sys.exit(subprocess.run([sys.executable, 'kit.py'], cwd=film).returncode)

if __name__ == '__main__': main()
