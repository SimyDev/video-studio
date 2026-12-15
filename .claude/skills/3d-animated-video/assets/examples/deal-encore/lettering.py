"""Same conversation across all four designs. Typeset in a 720 x 1280 design space."""
from shots import *
from PIL import ImageDraw,ImageColor
from title import pixel
starts=[0,1.64,4.18,7.24,9.72,11.65,duration]
lines=[('', 'Close a deal','in person.'),
       ('Confirm the need','“Menu photos','by Friday?”'),
       ('Name your price','“Ten edited shots','for $500.”'),
       ('Ask directly','“Shall we shoot','on Tuesday?”'),
       ('Pause and listen','“Yes, let’s do it.”',''),
       ('','Get it in writing.','')]
ink=['#0a3846','#fff5df','#402819','#fff3d3']
accent=['#bc321e','#4bf7fa','#12624f','#f4bd6a']
def layout(st,j):
 img=Image.new('RGBA',(1440,684));d=ImageDraw.Draw(img)
 label,a,b=lines[j]
 fg=ink[st];hi=accent[st]
 def text(x,y,s,fnt,size,c,maxw=604,spacing=0,mid=False,shadow=False):
  while size>12:
   f=face(fnt,int(size*2));w=f.getlength(s)+spacing*2*(len(s)-1)
   if w<=2*maxw:break
   size-=1
  l=x*2-(w/2 if mid else 0)
  for i,ch in enumerate(s):
   if shadow:d.text((l,y*2+4),ch,fill='#e8c698',font=f,anchor='ls')
   d.text((round(l),2*y),ch,fill=c,font=f,anchor='ls')
   l+=f.getlength(s[i:i+2])-f.getlength(s[i+1:i+2])+spacing*2
  return w/2
 if st==0:
  if label:text(360,115,label.upper(),'book',26,hi,spacing=2.55,mid=True)
  else:
   for s in [-1,1]:d.line((720+s*47,178,720+s*126,178),fill=hi,width=3)
   d.ellipse((706,164,734,192),fill=hi)
  text(360,(193 if label else 186) if b else 211,a,'serif',85 if not label else 78,fg,spacing=-1.96,mid=True)
  if b:text(360,271,b,'ital',94,hi,spacing=-2.24,mid=True)
 elif st==1:
  cap=label.upper() if label else ['PRESS START','DEAL CLOSED'][j==5]
  w=text(360,117,cap,'mono',26,'#ff9fd0',spacing=1.61,mid=True)
  for s0 in [-1,1]:
   for v0 in range(3):
    sz=11+5*v0
    x0=720+s0*(w+41+v0*29)
    d.rectangle((x0-sz//2,215-sz//2,x0+sz//2,215+sz//2),fill=hi)
  pixel(d,a,151 if b else 165,19.1 if j==0 else 16.0,fg)
  if b:pixel(d,b,226,19 if j==0 else 17,hi if j!=2 else '#ffdd57')
 elif st==2:
  if label:
   w=text(360,117,label,'book',34,hi,mid=True,spacing=.01)
   for z in [1,-1]:
    x0=720+z*(w+38)
    d.ellipse((x0-7,204,x0+7,218),fill=hi)
  else:
   for x0,y0,r0 in [(675,174,8),(720,174,15),(765,174,8)]:
    d.ellipse((x0-r0,y0-r0,x0+r0,y0+r0),fill=hi)
  text(360,197 if b else 214,a,'slab',80 if j==0 else 73,fg,spacing=-2.95,mid=True,shadow=True)
  if b:text(360,273,b,'slab',80,hi if j==0 else fg,spacing=-2.89,mid=True,shadow=True)
 else:
  if label:w=text(360,116,label.upper(),'deco',27,hi,spacing=1.32,mid=True)
  else:w=0
  for s0 in [-1,1]:
   x0=720+s0*(w+40)
   d.polygon([(x0,196),(x0+10,214),(x0,232),(x0-10,214)],fill=hi)
   d.line((x0+s0*17,214,720+s0*529,214),fill=hi,width=3)
   d.line((x0+s0*32,225,720+s0*485,225),fill=hi,width=2)
  if not label:d.polygon([(720,182),(735,214),(720,246),(705,214)],fill=hi)
  text(360,198 if b else 214,a,'didot',78,fg,mid=True,spacing=-2.5)
  if b:text(360,275,b,'didot',78,hi,mid=True,spacing=-2.38)
 return img
layout=lru_cache(24)(layout)
@lru_cache(24)
def field(st,w,short):
 k=w/720
 top,bottom=(214,335) if short else (264,393)
 h=int(k*bottom)
 fog=Image.new('RGB',(w,h),['#c8eff4','#1a1036','#ffe6b9','#1d0f1d'][st])
 mask=np.clip((bottom-np.arange(h)/k)/(bottom-top),0,1)
 mask=(mask*mask*(3-2*mask))*(1-.13*np.arange(h)/h)
 return fog,Image.fromarray(np.uint8(255*mask).reshape(-1,1)).resize((w,h))
def draw(st,t,w=1080):
 im=raw(st,t,w);k=w/720
 j=next(i for i in range(6) if t<starts[i+1])
 fog,mask=field(st,w,j>=4)
 im.paste(fog,(0,0),mask)
 q=ease(t,starts[j],starts[j]+.178) if j>0 else 1.
 y=13*(1-q);x=0
 if st==2:y+=6*math.sin(16*(t-starts[j]))*max(0,1-(t-starts[j])*2.38)
 if st==1:y=0
 layer=layout(st,j)
 if st==1 and q<1:layer=layer.crop((0,0,max(2,int(q*1440)),layer.height))
 elif q<1:layer=layer.copy();layer.putalpha(layer.getchannel('A').point(lambda v:int(v*q)))
 if k!=2:layer=layer.resize((max(1,round(layer.width*k*.5)),round(layer.height*k*.5)),Image.Resampling.LANCZOS)
 im.paste(layer,(round(k*x),round(k*y)),layer)
 return im
if __name__=='__main__':
 from sheets import sheet
 import sys
 times=[float(a) for a in sys.argv[1:]] or [.9,2.5,6.42,8.43,10.27,13.36]
 for t in times:
  for st in range(4):
   im=draw(st,t,1080).resize((720,1280),Image.Resampling.LANCZOS)
   im.save(f'review/s-{st}-{t}.jpg',quality=95)
 for j in range(0,len(times),3):
  sheet([f'review/s-{st}-{t}.jpg' for t in times[j:j+3] for st in range(4)],4,319,f'review/typeset{j}.jpg')
