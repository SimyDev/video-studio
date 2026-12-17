"""Surfaces and light, as arrays for Canvas.paint(): what a picture is made of besides flat colour. Each function returns a
function of (width, height), and sizes are in units of the 1080-wide frame, so a small draft looks like the final.

    c.paint('sky', ramp([(0, '#071A30'), (.7, '#1F6F78'), (1, '#F2C14E')]))        a gradient from top to bottom
    c.paint('sun', glow('#FFB347', .5), 240, 300, 840, 900, mode='screen')         light around a point
    c.paint('paper', grain(.06), mode='add')                                       over everything, last

The first argument of paint() is a name for the cache: use a new one when the settings change. Write your own the same way."""
import numpy as np

def rgb(color): return np.array([int(color[i:i + 2], 16) for i in (1, 3, 5)], 'float32') / 255
def _grid(w, h): return np.meshgrid((np.arange(w, dtype='float32') + .5) / w, (np.arange(h, dtype='float32') + .5) / h)
def smooth(a, b, x): u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)

def ramp(stops, angle=0.):
    """A gradient: [(0 to 1, colour), …], from the top down. angle in degrees turns it, 90 is from left to right."""
    def make(w, h):
        x, y = _grid(w, h); a = np.radians(angle); u = (x - .5) * np.sin(a) + (y - .5) * np.cos(a) + .5
        at = [s for s, _ in stops]; col = np.array([rgb(c) for _, c in stops])
        out = np.stack([np.interp(u, at, col[:, k]) for k in range(3)], -1).astype('float32')
        return out + np.random.default_rng(1).uniform(-.5, .5, (h, w, 1)).astype('float32') / 255 * 1.5     # no bands in a dark sky
    return make

def glow(color, size=.5, power=2.):
    """Light that falls off from the middle of its box. With mode='screen' or 'add'. Make the box twice as wide as the light."""
    def make(w, h):
        x, y = _grid(w, h); d = np.hypot(x - .5, y - .5) * 2; a = np.clip(1 - d, 0, 1) ** (power / max(size, .05) * .5)
        return np.dstack([np.broadcast_to(rgb(color), (h, w, 3)), a]).astype('float32')
    return make

def noise(w, h, cell, seed=0, octaves=4):
    """Soft cloudy noise from 0 to 1. cell is the size of the largest blobs in pixels."""
    rng = np.random.default_rng(seed); out = np.zeros((h, w), 'float32'); total = 0.
    for o in range(octaves):
        s = max(1., cell / 2 ** o); gw, gh = int(w / s) + 3, int(h / s) + 3; g = rng.random((gh, gw), 'float32')
        x, y = np.arange(w) / s, np.arange(h) / s; xi, yi = x.astype(int), y.astype(int); u, v = x - xi, y - yi; u, v = u * u * (3 - 2 * u), (v * v * (3 - 2 * v))[:, None]
        top = g[yi][:, xi] * (1 - u) + g[yi][:, xi + 1] * u; low = g[yi + 1][:, xi] * (1 - u) + g[yi + 1][:, xi + 1] * u
        out += (top * (1 - v) + low * v) * .5 ** o; total += .5 ** o
    return out / total

def grain(amount=.05, seed=0, size=1.6):
    """Film or paper grain, lighter and darker. With mode='add'."""
    def make(w, h):
        s = max(1., size * w / 1080); rng = np.random.default_rng(seed); g = rng.normal(0, 1, (int(h / s) + 1, int(w / s) + 1)).astype('float32')
        g = g[(np.arange(h) / s).astype(int)][:, (np.arange(w) / s).astype(int)]; return np.repeat(g[:, :, None] * amount, 3, 2)
    return make

def paper(color, rough=.05, fibres=.03, seed=0):
    """Paper, card, felt or plaster: cloudy, with fine fibres."""
    def make(w, h):
        k = w / 1080; n = noise(w, h, 260 * k, seed, 5) - .5; f = noise(w, h, max(1.5, 5 * k), seed + 1, 2) - .5
        return np.clip(rgb(color) * (1 + (n * rough * 2 + f * fibres * 4)[:, :, None]), 0, 1).astype('float32')
    return make

def wood(light, dark, planks=0, seed=0, along='y'):
    """Boards with grain, like a court. planks: how many next to each other."""
    def make(w, h):
        a, b = (w, h) if along == 'y' else (h, w); k = min(w, h) / 1080; x = np.arange(a, dtype='float32')
        warp = (noise(a, b, 420 * k, seed, 2) - .5) * 60 * k; lines = np.sin((x + warp) / (5.5 * k) + 5 * noise(a, b, 200 * k, seed + 3, 2)) * .5 + .5
        m = .35 * lines + .4 * noise(a, b, 120 * k, seed + 5, 3); out = None
        if planks:
            n = (x / a * planks).astype(int); rng = np.random.default_rng(seed); m = m + rng.uniform(-.16, .16, planks + 1).astype('float32')[n]
            edge = np.abs((x / a * planks) % 1 - .5) * 2; m = np.where(edge > 1 - .03, 1.15, m)
        m = np.clip(m, 0, 1.2)[:, :, None]; out = rgb(light) * (1 - m) + rgb(dark) * m
        return np.clip(out if along == 'y' else out.transpose(1, 0, 2), 0, 1).astype('float32')
    return make

def dots(color, pitch=14, angle=22., top=0., bottom=1.):
    """Print dots that grow from `top` to `bottom` (0 to 1) down the box. With mode='multiply' for ink, or 'normal'."""
    def make(w, h):
        p = pitch * w / 1080 if w >= 300 else pitch * .3; yy, xx = np.mgrid[0:h, 0:w].astype('float32'); a = np.radians(angle)
        u, v = (xx * np.cos(a) + yy * np.sin(a)) / p, (yy * np.cos(a) - xx * np.sin(a)) / p; d = np.hypot(u % 1 - .5, v % 1 - .5)
        r = (top + (bottom - top) * yy / h) * .72; return np.dstack([np.broadcast_to(rgb(color), (h, w, 3)), smooth(-.06, .06, r - d)]).astype('float32')
    return make

def shade(strength=.5, centre=(.5, .45), color='#000000'):
    """Darker towards the edges, which pulls the eye to the middle."""
    def make(w, h):
        x, y = _grid(w, h); d = np.hypot((x - centre[0]) * .9, y - centre[1]); a = smooth(.25, .85, d) * strength
        return np.dstack([np.broadcast_to(rgb(color), (h, w, 3)), a]).astype('float32')
    return make
