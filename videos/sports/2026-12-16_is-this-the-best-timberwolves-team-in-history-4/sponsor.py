"""The closing cards, and the sponsor slot: a short read and an end card, both with the disclosure.

film.py turns it on with SPONSOR = '<a name under "sponsors" in channels/sports.json>' and a shot called 'sponsor' where
the read is said. What that shot and the end card show is decided here and not in film.py, so the disclosure cannot be
left out. Its text comes from the channel's settings: the sponsor's own "disclosure", or else the channel's."""
from pathlib import Path
import film
from kit import CHANNEL, REPO, Shot, ease, out
from stats import Say
NAME = getattr(film, 'SPONSOR', None)
SETTINGS = CHANNEL['sponsor']

def settled(text): return Say(text, kind='settings')          # its numbers come from the channel's settings, such as 21+

def current():
    if NAME is None: return None
    if NAME not in SETTINGS['sponsors']: raise SystemExit(f'SPONSOR {NAME!r} is not in channels/sports.json. There are: {", ".join(SETTINGS["sponsors"])}')
    s = dict(SETTINGS['sponsors'][NAME]); s['disclosure'] = (s.get('disclosure') or SETTINGS['disclosure'] or '').strip()
    if not s['disclosure']: raise SystemExit('A sponsored video needs a disclosure, and channels/sports.json has none.')
    if s.get('logo') and not (REPO / s['logo']).is_file(): raise SystemExit(f'The logo {s["logo"]} does not exist.')
    return s

class Sponsored:
    """One of the two cards. Everything on it is up from its first frame, so the disclosure is there the whole time."""
    def __init__(self, closing): self.closing = closing
    def draw(self, c, t, shot):
        from draw import ACCENT, INK, LINE, MUTED, PANEL
        s = current(); q = out(t, shot.start, .5)
        c.rect(60, 420, 960, 1180, PANEL, 28); c.rect(60, 420, 60 + 900 * ease(t, shot.start, shot.end), 432, ACCENT)
        c.text(510, 560, 'Thanks to our sponsor' if self.closing else settled(s.get('line') or 'Sponsored by'), 'label', 40, MUTED, 'ms', fit=780)
        top = 640 + 40 * (1 - q)
        if s.get('logo'): c.picture(REPO / s['logo'], 180, top, 840, top + 240); c.text(510, 980, settled(s['name']), 'label', 48, INK, 'ms', fit=780)
        else: c.wrapped(510, top + 150, settled(s['name']).upper(), 'number', 150, INK, 780, 2, .95, 'ms')
        c.rect(120, 1040, 900, 1042, LINE)
        c.wrapped(510, 1096, settled(s['disclosure']), 'label', 34, INK, 780, 2, 1.3, 'ms')

class EndCard:
    """The channel's own closing card, if channels/sports.json has one: {"lines": ["Follow for more"], "seconds": 2}."""
    def draw(self, c, t, shot):
        from draw import ACCENT, INK
        lines = CHANNEL['end_card']['lines']; y = 760
        for i, line in enumerate(lines): y = c.wrapped(60, y, settled(line).upper(), 'number', 150, INK, 900, 2, .95) + 160
        c.rect(60, 560, 60 + 900 * out(t, shot.start, .5), 574, ACCENT)

def place(shots, duration):
    """Puts the cards into the film. Returns its shots and its length."""
    names = [s.name for s in shots]; s = current()
    if s is None and 'sponsor' in names: raise SystemExit("There is a shot called 'sponsor', but SPONSOR is None.")
    if s is not None and 'sponsor' not in names: raise SystemExit("SPONSOR is set, so film.py needs a shot called 'sponsor' where the read is said, or a silent one: ('sponsor', 3) in the script.")
    shots = [Shot('sponsor', x.start, (Sponsored(False),)) if x.name == 'sponsor' else x for x in shots]
    end = CHANNEL['end_card']
    if end: shots.append(Shot('end_card', duration, (EndCard(),))); duration += end['seconds']
    if s: shots.append(Shot('sponsor_card', duration, (Sponsored(True),))); duration += SETTINGS['end_card_seconds']
    return shots, round(duration, 2)
