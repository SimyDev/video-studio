"""Captions, and one finished frame. The captions are the spoken words, a few at a time, with the word that is being said lit.
Their font, size and place are the same in every video, and kit.js draws them. look.py can set their colours."""
import tempfile
from pathlib import Path
from PIL import Image
from kit import film, voice

def phrases():
    """(start, end, [(word, when it is said)])."""
    words = iter(voice.words); rows = []
    for a, b, text in voice.subtitles(words=4, chars=22): rows.append((a, b, tuple((w, next(words)[1]) for w in text.split())))
    if rows: rows[0] = (0., *rows[0][1:])          # the first words are up on frame one, which is also the thumbnail
    return rows
ROWS = phrases() if voice and getattr(film, 'SUBTITLES', True) else []

def draw(st, t, w=1080, captions=True):
    from hyper import stage
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / 'frame.png'; stage().frame(t, path, w, captions)
        with Image.open(path) as im: return im.convert('RGB')
