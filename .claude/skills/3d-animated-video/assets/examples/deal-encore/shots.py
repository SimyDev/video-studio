from pathlib import Path
import ctypes as C,math,numpy as np
from PIL import Image,ImageFont,ImageDraw
from functools import lru_cache
root=Path(__file__).resolve().parent
duration=14.75
fps=24
styles=['riviera','voxel','woodshop','deco']
def sat(x):return max(0,min(1,x))
def ease(t,a,b):
 x=sat((t-a)/(b-a))
 return x*x*(3-2*x)
def mix(a,b,q):return a+(b-a)*q
native=C.CDLL(str(root/'engine.so'))
native.draw3d.argtypes=[C.c_int]*3+[C.c_void_p]*3
native.draw3d.restype=None
fontfiles={'grotesk':('HelveticaNeue.ttc',1),'clay':('Supplemental/Futura.ttc',2),
 'serif':('Supplemental/Bodoni 72.ttc',2),'ital':('Supplemental/Bodoni 72.ttc',1),
 'slab':('Supplemental/Rockwell.ttc',2),'book':('Supplemental/GillSans.ttc',4),
 'deco':('Supplemental/Copperplate.ttc',0),'didot':('Supplemental/Didot.ttc',2),
 'tech':('Supplemental/DIN Alternate Bold.ttf',0),'mono':('Menlo.ttc',0),
 'ink':('Supplemental/DIN Condensed Bold.ttf',0),'round':('Avenir Next.ttc',8),
 'body':('HelveticaNeue.ttc',10)}
@lru_cache(200)
def face(name,size):
 path,num=fontfiles[name]
 return ImageFont.truetype('/System/Library/Fonts/'+path,int(size),index=num)
@lru_cache(4)
def quote(st):
 bg=['#fff6de','#eeefff','#fff1c7','#fff2dc'][st]
 ink=['#094552','#1e1c49','#48321b','#321725'][st]
 accent=['#da351b','#7935b8','#b2361b','#941536'][st]
 im=Image.new('RGB',(800,1000),bg);d=ImageDraw.Draw(im)
 def txt(x,y,s,font,n,color=ink):
  d.text((x,y),s,anchor='ls',font=face(font,n),fill=color)
 if st==3:
  for k in [18,28]:
   d.rectangle((k,k,799-k,999-k),outline='#b9944f',width=3)
 elif st==0:
  for k in range(25):d.rectangle((48+29*k,31,61+29*k,62),fill=accent)
 elif st==1:
  for k in range(9):d.rectangle((564+20*k,104,578+20*k,122),fill=accent)
 elif st==2:
  for k in range(24):d.ellipse((48+30*k,41,57+30*k,50),fill=accent)
 txt(65,137,'PHOTO SERVICES',['book','mono','slab','deco'][st],33,accent)
 d.line((65,163,735,163),fill=ink,width=4)
 title=['serif','mono','slab','didot'][st]
 txt(62,270,'Menu photos',title,87)
 txt(64,349,'10 edited images','body',54)
 txt(63,503,'$500',title,127,accent)
 txt(713-158,490,'TOTAL','mono',48)
 d.line((65,555,735,555),fill=ink,width=3)
 for i,(a,b) in enumerate([('Shoot','Tuesday'),('Delivery','Friday')]):
  y=633+i*80
  txt(65,y,a,'body',49);txt(412,y,b,'grotesk',52)
 d.line((65,885,740,885),fill=ink,width=3)
 txt(65,939,'CLIENT SIGNATURE','mono',27)
 return im
@lru_cache(4)
def distant(st):
 return np.asarray(quote(st).resize((185,76),Image.Resampling.LANCZOS).resize((800,1000),Image.Resampling.BICUBIC))
def page(st,t):
 if t<4.18 or 7.24<=t<11.65:return distant(st),(.125,.847)
 if t<11.65:return np.asarray(quote(st)),(.125,.847)
 a=ease(t,12.16,13.57)
 im=quote(st).copy();d=ImageDraw.Draw(im)
 coords=np.array([(100,847),(172,782),(203,767),(205,782),(167,846),(152,865),(127,864),(125,852),(157,837),(229,819),(266,818),(254,832),(234,855),(250,860),(316,818),(285,852),(295,855),(364,792),(332,841),(339,851),(393,811),(368,848),(381,851),(417,820),(426,851),(454,821),(452,846),(504,832),(474,838),(274,866),(493,847),(542,848)])
 if st==1:
  coords=np.array([(98,850),(153,786),(126,851),(198,784),(227,783),(180,851),(219,824),(220,843),(260,818),(244,854),(316,786),(273,840),(332,788),(281,855),(318,820),(342,842),(402,815),(362,845),(385,857),(423,820),(447,847),(507,828),(160,873),(540,847)])
 elif st==2:
  coords=np.array([(93,825),(217,776),(142,848),(216,826),(232,848),(290,813),(253,845),(261,850),(315,816),(288,843),(352,766),(306,847),(375,820),(327,852),(396,811),(388,846),(432,818),(442,849),(483,826),(461,846),(528,832),(512,846),(291,864),(544,854)])
 elif st==3:
  coords=np.array([(96,849),(132,807),(175,776),(241,775),(159,818),(226,810),(188,854),(127,850),(109,834),(247,848),(300,815),(270,847),(310,838),(356,796),(322,847),(364,818),(387,850),(412,840),(452,789),(432,839),(419,857),(470,816),(503,807),(464,851),(527,835),(182,870),(555,853)])
 pts=[coords[0].astype(float)]
 for p,q in zip(coords,coords[1:]):
  pts+=list(np.linspace(p,q,max(2,int(np.linalg.norm(q-p))),endpoint=True))
 index=int((len(pts)-1)*a)
 col=['#1751a2','#3741ad','#165454','#272839'][st]
 if index>0:d.line([tuple(x) for x in pts[:index+1]],fill=col,width=7,joint='curve')
 return np.asarray(im),pts[index]/[800,1000]

def camera(st,t):
 cut=max(x for x in [0,1.64,4.18,7.24,9.72,11.65] if x<=t)
 if st in (1,2) and cut<11.65:t=max(cut,math.floor(12*t+.0001)/12)
 mod=[-3,5,-3,2][st]
 roll=[-.7,0,1.4,-1.6][st]
 if t<1.64:
  u=ease(t,-.21,1.88)
  yaw=[-16+26*u,23-25*u,-18+12*u,16-26*u][st]
  pitch=[14-8*u,23-9*u,8+7*u,5+6*u][st]
  vals=[yaw,pitch,roll,8.23-1.035*u,.566,0,.16,0]
 elif t<4.18:
  u=ease(t,1.38,4.43)
  yaw=[-46+12*u,-29-11*u,-32-11*u,-40+14*u][st]
  vals=[yaw,7-5*u,-roll*.71,3.41-.614*u,.584,-1.886,[1.342,1.186,1.147,1.331][st]+.096*u,-.37]
 elif t<7.24:
  u=ease(t,4.06,7.64);p=ease(t,4.32,5.85)
  yaw=[-20+24*u,-6+6*u,13-21*u,18-12*u][st]
  vals=[yaw,[50,72,57,52][st]+[29,13,23,24][st]*u,-roll*1.44,3.93-1.253*u,.573,-.275+.578*p,.12,.044]
 elif t<9.72:
  u=ease(t,6.96,10.14)
  vals=[[14-22*u,-16+9*u,.5+10*u,-13+21*u][st],[6,14,11,5][st]-2*u,roll*.37,7.31-.485*u,.551,0,.829,0]
 elif t<11.65:
  u=ease(t,9.49,11.91)
  vals=[[35+11*u,43-9*u,34+6*u,42-15*u][st],3+4*u,roll*.71,2.84+.384*u,.563,1.943,[1.472,1.124,1.047,1.515][st]-.142*u,-.338]
 else:
  u=ease(t,11.38,12.85);p=ease(t,13.44,14.83)
  vals=[[-9+13*u,1-3*u,16-12*u,-14+17*u][st],61+17*u+6*p,roll,2.54-.442*u+.566*p,.584,.323,.146,.205-.206*p]
 return [t]+[v*math.pi/180 for v in vals[:3]]+vals[3:]
def raw(st,t,w=720):
 h=w*16//9;params=camera(st,t);p,pt=page(st,params[0])
 v=np.array(params+list(pt),dtype='float32')
 data=np.empty((h,w,3),dtype='uint8')
 native.draw3d(w,h,st,v.ctypes.data,data.ctypes.data,p.ctypes.data)
 return Image.fromarray(data)
if __name__=='__main__':
 import sys
 from sheets import sheet
 samples=[float(t) for t in sys.argv[1:]] or [.51,2.22,4.91,6.66,8.2,10.66,12.78,14.54]
 for j,t in enumerate(samples):
  for st in range(4):
   raw(st,t,720).save(f'review/{st}-{t}.jpg',quality=94)
 for j in range(0,len(samples),3):sheet([f'review/{st}-{t}.jpg' for t in samples[j:j+3] for st in range(4)],4,294,f'review/raw{j}.jpg')
