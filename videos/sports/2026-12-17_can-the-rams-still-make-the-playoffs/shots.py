"""One frame without captions, and the stats a shot shows. Both come from world.js, by way of hyper.py. The source line under
every shot with a stat is added by kit.js, so that no film can forget it."""
from functools import lru_cache
from hyper import stage
from kit import fps, shots

@lru_cache(None)
def sources(i):
    """The stats that shot i shows at any moment."""
    s = shots[i]; seen = {}
    for drawn in stage().words([s.start + (s.end - 1 / fps - s.start) * k / 8 for k in range(9)]):
        for d in drawn:
            if getattr(d.text, 'kind', '') == 'stat':
                for one in d.text.stats: seen.setdefault(one.id, one)
    return tuple(seen.values())
