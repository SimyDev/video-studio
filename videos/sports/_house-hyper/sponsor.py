"""The closing cards, and the sponsor slot: a short read and an end card, both with the disclosure.

film.py turns it on with SPONSOR = '<a name under "sponsors" in channels/sports.json>' and a shot called 'sponsor' where
the read is said. What that shot and the end card show is decided in kit.js and not in world.js, so the disclosure cannot be
left out: in those shots world.js only draws the picture behind the card, and its words are left out. Its text comes from the channel's settings: the sponsor's own "disclosure", or else the channel's."""
import film
from kit import CHANNEL, Shot
NAME = getattr(film, 'SPONSOR', None)
SETTINGS = CHANNEL['sponsor']

def current():
    if NAME is None: return None
    if NAME not in SETTINGS['sponsors']: raise SystemExit(f'SPONSOR {NAME!r} is not in channels/sports.json. There are: {", ".join(SETTINGS["sponsors"])}')
    s = dict(SETTINGS['sponsors'][NAME]); s['disclosure'] = (s.get('disclosure') or SETTINGS['disclosure'] or '').strip()
    if not s['disclosure']: raise SystemExit('A sponsored video needs a disclosure, and channels/sports.json has none.')
    if s.get('logo'): raise SystemExit('This kit cannot show a sponsor\'s logo yet. Make the video with the classic kit.')
    return s

def place(shots, duration):
    """Puts the cards into the film. Returns its shots and its length."""
    names = [s.name for s in shots]; s = current()
    if s is None and 'sponsor' in names: raise SystemExit("There is a shot called 'sponsor', but SPONSOR is None.")
    if s is not None and 'sponsor' not in names: raise SystemExit("SPONSOR is set, so film.py needs a shot called 'sponsor' where the read is said, or a silent one: ('sponsor', 3) in the script.")
    end = CHANNEL['end_card']
    if end: shots.append(Shot('end_card', duration)); duration += end['seconds']
    if s: shots.append(Shot('sponsor_card', duration)); duration += SETTINGS['end_card_seconds']
    return shots, round(duration, 2)
