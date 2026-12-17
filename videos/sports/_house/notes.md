# Notes: sports house film

**Brief.** The sports channel's style and all its components in one film, with sample data. Built with Python and Pillow, next to the 3D kit, because the owner chose that over adding Remotion.

**Invented.** The league, teams, players and all numbers. The source line says so in every shot.

**No recording.** Its timing is estimated from the words, so it has music and effects but no voice. Real videos always have the owner's recording.

**Colours.** Orange for the subject, blue for the other side. Checked on the dark background for contrast and colour blindness. Change them for a film in its `look.py`, and for all films in `channels/sports.json`.

## Versions
- **v1**, 2026-12-16. Eight shots, 41 s. Not yet seen by the owner.
- **v2**, 2026-12-16. Asked by the owner: the fixed style is gone, because the videos looked generic. Every video gets its own look in `look.py`, picked from
  four stills (`looks.py`). New to draw with: `texture.py`, and paths, layers, blend modes and tilted text in `draw.py`. Captions have an outline now. The demo itself looks the same.
