"""Checks a film of a channel that has to prove its numbers, before the bot renders it.

  .venv/bin/python bot/python/check_film.py <film folder> --sponsor <name or none> [--places]

The checks are in the film folder, where the AI that made the film works too. So this first makes sure that every file it
took from the house film is still a version the house film has or had (film.py, look.py and world.js are the film's own), and that the sponsor is the one the owner asked for.
A film with a world.js comes from _house-hyper, and any other from _house.
Then it runs the film's own check (kit.py).
--places is for a film that was picked from a storyboard. Its film.py says in PLACES where every shot is, and this counts them, so a
film can't stay in one spot. It goes by the names: whether two places really look different is for the eye."""
import ast, json, math, subprocess, sys
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]
LATER = {'looks.py', 'texture.py'}      # films from before these have none. Nothing in them checks a film

def literal(film, name):
    """A plain value from film.py, without running it."""
    for n in ast.parse((film / 'film.py').read_text()).body:
        if isinstance(n, ast.Assign) and getattr(n.targets[0], 'id', '') == name:
            try: return ast.literal_eval(n.value)
            except ValueError: sys.exit(f'{name} in film.py has to be written out, with nothing calculated in it')

def travels(shots, places):
    """What's wrong with where the shots are. 15 shots need 9 places, and never more than two in a row in one."""
    if not isinstance(places, dict): return ["film.py has no PLACES: a dict with the place of every shot, like {'hook': 'the docks in the rain'}"]
    bad = [f'PLACES has no place for {", ".join(missing)}'] if (missing := [s for s in shots if not str(places.get(s) or '').strip()]) else []
    if extra := [s for s in places if s not in shots]: bad.append(f'PLACES has {", ".join(map(str, extra))}, and there is no such shot')
    at = [str(places.get(s) or '').strip().lower() for s in shots]; need = min(len(shots), max(8, math.ceil(len(shots) * .6))); have = len(set(at) - {''})
    if have < need: bad.append(f'{len(shots)} shots are in {have} places, and need at least {need}. Draw new places, and not other views of the same one')
    bad += [f'{shots[i]}, {shots[i + 1]} and {shots[i + 2]} are all in "{places[shots[i]]}". Two in a row is the most' for i in range(len(at) - 2) if at[i] and at[i] == at[i + 1] == at[i + 2]]
    return bad

def main():
    routed = '--places' in sys.argv; sys.argv = [a for a in sys.argv if a != '--places']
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
    if code := subprocess.run([sys.executable, 'kit.py'], cwd=film).returncode: sys.exit(code)
    if routed:
        shots = json.loads(subprocess.run([sys.executable, '-c', 'import json; from kit import shots; print(json.dumps([s.name for s in shots]))'], cwd=film, capture_output=True, text=True, check=True).stdout.splitlines()[-1])
        if bad := travels(shots, literal(film, 'PLACES')): sys.exit('The film stays in one spot:\n' + '\n'.join(f'- {b}' for b in bad))

if __name__ == '__main__': main()
