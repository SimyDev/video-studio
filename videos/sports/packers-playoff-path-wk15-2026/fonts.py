"""Font lookup. Two families: Bebas Neue for numbers and headlines, Inter for labels. Both may be used commercially (OFL)."""
from functools import lru_cache
import shutil, subprocess
from PIL import ImageFont
FILES = {  # role: (fontconfig pattern, the family it has to be)
    'number': ('Bebas Neue:bold', 'Bebas Neue'), 'label': ('Inter:semibold', 'Inter'), 'plain': ('Inter:medium', 'Inter'),
    'caption': ('Inter:extrabold', 'Inter'), 'mono': ('DejaVu Sans Mono', ''),
}

@lru_cache(None)
def _file(name):
    pattern, family = FILES[name]
    if not shutil.which('fc-match'): raise FileNotFoundError('fc-match is missing, so fonts cannot be found')
    path, index, got = subprocess.check_output(['fc-match', '-f', '%{file}|%{index}|%{family}', pattern], text=True).split('|')
    if family not in got: raise FileNotFoundError(f'the font {family} is not installed. The closest one is {got}')
    return path, int(index)

@lru_cache(400)
def face(name, size):
    path, index = _file(name)
    return ImageFont.truetype(path, int(size), index=index)
