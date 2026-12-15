"""Render one 3D frame, without captions. raw(style index, seconds, width) returns a PIL image."""
import math
import numpy as np
from PIL import Image
from kit import C, camera, channels as names, film, framing, voice, native, styles, OUT_W, OUT_H, Cam
from looks import LOOKS
from art import page

def raw(st, t, w=720, solo=0, cam=None):
    """solo=n draws only solo(n) from scene.hpp on an empty stage, for turntables and cast sheets."""
    h = round(w * OUT_H / OUT_W); h += h % 2
    pose, shot, c = camera(st, t)
    c = cam or c
    tex, channels = page(st, pose)
    assert tex.shape == (film.ATLAS[1], film.ATLAS[0], 3), f'art.py returned {tex.shape}'
    tex = np.ascontiguousarray(tex, 'uint8')
    channels = dict(channels, voice=voice.level(pose) if voice else 0.)
    missing = set(names) - set(channels)
    assert not missing, f'art.page did not return channels {missing}'
    d = math.pi / 180; s = film.SHOTS[shot]
    span, fx, fy = (c.width * max(1, OUT_W / OUT_H), .5, c.fy) if cam else framing(c, s.label or any(s.lines))
    v = np.array([pose, shot, c.yaw * d, c.pitch * d, c.roll * d, c.width, span, fx, fy, *c.at,
                  s.lens or LOOKS[styles[st]]['lens'], s.blur, solo, s.shadow or film.SHADOW_SPAN], 'float32')
    ch = np.array([channels[k] for k in names] + [0], 'float32')
    out = np.empty((h, w, 3), 'uint8')
    ptr = lambda a: a.ctypes.data_as(C.c_void_p)
    native().draw3d(w, h, st, ptr(v), ptr(ch), ptr(tex), ptr(out))
    return Image.fromarray(out)
