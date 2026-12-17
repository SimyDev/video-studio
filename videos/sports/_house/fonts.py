"""Font lookup. Bebas Neue for numbers and headlines and Inter for labels, unless look.py has others. All of them, and the ones in
the repo's fonts/ folder, may be used commercially. The captions stay in Inter, so they read the same in every video."""
from functools import lru_cache
from pathlib import Path
import shutil, subprocess
from PIL import ImageFont
import look
FILES = {  # role: (fontconfig pattern, the family it has to be)
    'number': ('Bebas Neue:bold', 'Bebas Neue'), 'label': ('Inter:semibold', 'Inter'), 'plain': ('Inter:medium', 'Inter'),
    'caption': ('Inter:extrabold', 'Inter'), 'mono': ('DejaVu Sans Mono', ''),
}
SHARED = next(p for p in Path(__file__).resolve().parents if (p / 'channels').is_dir()) / 'fonts'
FILES.update({role: (font, font.partition(':')[0]) for role, font in look.FONTS.items() if role not in ('caption', 'mono')})

@lru_cache(None)
def _file(name):
    pattern, family = FILES[name]
    if pattern.endswith(('.ttf', '.otf')):
        if not (SHARED / pattern).is_file(): raise FileNotFoundError(f'{pattern} is not in fonts/. There are: {", ".join(sorted(f.name for f in SHARED.glob("*.?tf")))}')
        return str(SHARED / pattern), 0
    if not shutil.which('fc-match'): raise FileNotFoundError('fc-match is missing, so fonts cannot be found')
    path, index, got = subprocess.check_output(['fc-match', '-f', '%{file}|%{index}|%{family}', pattern], text=True).split('|')
    if family not in got: raise FileNotFoundError(f'the font {family} is not installed. The closest one is {got}')
    return path, int(index)

@lru_cache(400)
def face(name, size):
    path, index = _file(name)
    return ImageFont.truetype(path, int(size), index=index)
