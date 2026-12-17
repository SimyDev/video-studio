"""Captions over the picture. draw(style index, seconds, width) returns the finished frame.
They are the spoken words, a few at a time, with the word that is being said lit. Their font, size and place are the same in
every video. look.py can set their colours, and the outline keeps them readable on any picture."""
from functools import lru_cache
from PIL import Image, ImageDraw
from fonts import face
from kit import CAPTION, film, voice
from shots import raw
AT, SIZE, WIDEST, EDGE = (510, 1490), 62, 860, 7

def phrases():
    """(start, end, [(word, when it is said)])."""
    words = iter(voice.words); rows = []
    for a, b, text in voice.subtitles(words=4, chars=22): rows.append((a, b, tuple((w, next(words)[1]) for w in text.split())))
    if rows: rows[0] = (0., *rows[0][1:])          # the first words are up on frame one, which is also the thumbnail
    return rows
ROWS = phrases() if voice and getattr(film, 'SUBTITLES', True) else []

@lru_cache(64)
def card(words, now, k):
    """One phrase with word number `now` lit."""
    text = ' '.join(words); size = SIZE
    while size > 30 and face('caption', round(size * k)).getlength(text) > WIDEST * k: size -= 2
    f = face('caption', round(size * k)); pad = round(12 * k)
    im = Image.new('RGBA', (round(f.getlength(text)) + 2 * pad, round(size * 1.5 * k))); d = ImageDraw.Draw(im)
    for outline in (True, False):                  # all the outlines first, so none covers a letter next to it
        for i, w in enumerate(words):
            d.text((pad + f.getlength(' '.join(words[:i]) + (' ' if i else '')), im.height / 2), w, font=f, anchor='lm', fill=CAPTION['edge'] if outline else CAPTION['lit' if i == now else 'ink'],
                   stroke_width=max(1, round(EDGE * k)) if outline else 0, stroke_fill=CAPTION['edge'])
    return im

def draw(st, t, w=1080, captions=True):
    im = raw(st, t, w)
    if not captions: return im
    for a, b, words in ROWS:
        if a <= t < b:
            now = max((i for i, (_, at) in enumerate(words) if at <= t + .02), default=0)
            c = card(tuple(x for x, _ in words), now, im.width / 1080)
            im.paste(c, (round(AT[0] * im.width / 1080 - c.width / 2), round(AT[1] * im.width / 1080 - c.height / 2)), c); break
    return im
