"""The slot for a flat 2D host. The channel has none, so HOSTS is empty and "host" in channels/sports.json is null.

To turn one on later: write a function here that draws the host on the canvas, inside BOX, add it to HOSTS, and put its
name in channels/sports.json. Every shot then shows it above the captions, so leave BOX free in the film's charts.

    def mia(c, t, level): ...        t is the film's time, level how loud the voice is (0 to 1), for the mouth
    HOSTS = {'mia': mia}"""
from kit import CHANNEL, voice
BOX = (60, 1020, 340, 1370)
HOSTS = {}

def draw(c, t):
    name = CHANNEL['host']
    if name is None: return
    if name not in HOSTS: raise KeyError(f'channels/sports.json asks for the host {name!r}, but host.py has {", ".join(HOSTS) or "none yet"}')
    HOSTS[name](c, t, voice.level(t) if voice else 0.)
