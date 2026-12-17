"""Font lookup. Names are roles, not families, so a caption keeps its voice on another machine."""
from functools import lru_cache
import os, shutil, subprocess, sys
from PIL import ImageFont
MAC = '/System/Library/Fonts/'
FILES = {  # role: (macOS file, face index, fontconfig pattern used elsewhere)
    'grotesk': ('HelveticaNeue.ttc', 1, 'Helvetica Neue,Inter,Liberation Sans:bold'),
    'body': ('HelveticaNeue.ttc', 10, 'Helvetica Neue,Inter,Liberation Sans:medium'),
    'clay': ('Supplemental/Futura.ttc', 2, 'Futura,Jost,URW Gothic:bold'),
    'round': ('Avenir Next.ttc', 8, 'Avenir Next,Nunito,Quicksand:bold'),
    'serif': ('Supplemental/Bodoni 72.ttc', 2, 'Bodoni 72,Libre Bodoni,Playfair Display:bold'),
    'ital': ('Supplemental/Bodoni 72.ttc', 1, 'Bodoni 72,Libre Bodoni,Playfair Display:italic'),
    'slab': ('Supplemental/Rockwell.ttc', 2, 'Rockwell,Roboto Slab,Zilla Slab:bold'),
    'book': ('Supplemental/GillSans.ttc', 4, 'Gill Sans,Cabin,Lato:bold'),
    'deco': ('Supplemental/Copperplate.ttc', 0, 'Copperplate,Cinzel,Marcellus SC'),
    'didot': ('Supplemental/Didot.ttc', 2, 'Didot,GFS Didot,Playfair Display:bold'),
    'tech': ('Supplemental/DIN Alternate Bold.ttf', 0, 'DIN Alternate,Barlow,D-DIN:bold'),
    'ink': ('Supplemental/DIN Condensed Bold.ttf', 0, 'DIN Condensed,Oswald,Bebas Neue:bold'),
    'mono': ('Menlo.ttc', 0, 'Menlo,JetBrains Mono,DejaVu Sans Mono'),
}
ROLES = {  # look: fonts for the small label, the first and second caption lines, and printed props
    'graphite': dict(label='grotesk', line1='grotesk', line2='grotesk', title='grotesk'),
    'clay': dict(label='round', line1='clay', line2='clay', title='clay'),
    'blueprint': dict(label='mono', line1='tech', line2='tech', title='tech'),
    'print': dict(label='tech', line1='ink', line2='ink', title='ink'),
    'riviera': dict(label='book', line1='serif', line2='ital', title='serif'),
    'voxel': dict(label='mono', line1='mono', line2='mono', title='mono'),
    'woodshop': dict(label='book', line1='slab', line2='slab', title='slab'),
    'deco': dict(label='deco', line1='didot', line2='didot', title='didot'),
}
def fonts(look): return ROLES[look]

@lru_cache(None)
def _file(name):
    path, index, pattern = FILES[name]
    if os.path.exists(MAC + path): return MAC + path, index
    if shutil.which('fc-match'):
        got = subprocess.check_output(['fc-match', '-f', '%{file}|%{index}|%{family}', pattern], text=True).split('|')
        print(f'font {name}: using {got[2]}', file=sys.stderr)
        return got[0], int(got[1])
    raise FileNotFoundError(f'No font for role {name}. Point FILES[{name!r}] in fonts.py at a font file.')

@lru_cache(400)
def face(name, size):
    path, index = _file(name)
    return ImageFont.truetype(path, int(size), index=index)
