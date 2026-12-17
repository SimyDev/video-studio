"""Paint the fitted enamel lettering for the miniature arena."""
from functools import lru_cache
import numpy as np
from PIL import Image,ImageDraw
from kit import film
from brand import alive
from fonts import face

@lru_cache(None)
def arena():
    im=Image.new('RGB',film.ATLAS,film.MATERIALS['NIGHT'])

    for name,s in film.INK.items():
        x,y,w,h=film.REGIONS[name]
        gold=name in 'wl pace oldwins newwins mvp rank now then modern four day split pts sample q a b'.split()
        f=face('clay',180)
        l,t,r,b=f.getbbox(s)
        # A tight crop gives scene.hpp control over the physical letter height.
        tile=Image.new('RGB',(r-l+10,b-t+10),film.MATERIALS['NIGHT'])
        ImageDraw.Draw(tile).text((5-l,5-t),s,font=f,fill='#ffda61' if gold else '#fff9e9')
        im.paste(tile.resize((w,h),Image.Resampling.LANCZOS),(x,y))
    return np.asarray(im)

def page(st,t):
    return arena(),alive(film.VOICE,t)
