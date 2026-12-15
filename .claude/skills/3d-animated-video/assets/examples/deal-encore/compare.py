"""Synchronized four-way display with identifiers. Keep one audio track."""
from shots import root,styles,fps,duration
from lettering import face
from PIL import Image,ImageDraw
from pathlib import Path
import subprocess as sp

def compare():
 im=Image.new('RGBA',(2160,3840))
 d=ImageDraw.Draw(im)
 for i,s in enumerate(styles):
  x=(i%2)*1080+68;y=(i//2)*1920+1778
  title=s.capitalize()
  f=face('grotesk',49)
  w=round(f.getlength(title))+160
  d.rounded_rectangle((x,y-62,x+w,y+29),radius=17,fill=(13,16,21,229),outline=(248,247,243,80),width=2)
  d.text((x+26,y),'0'+str(i+5),font=face('mono',35),anchor='ls',fill='#c3c9d1')
  d.line((x+91,y-38,x+91,y),fill='#999fa9',width=2)
  d.text((x+115,y),title,font=f,anchor='ls',fill='white')
 (root/'review').mkdir(exist_ok=True)
 im.resize((1080,1920),Image.Resampling.LANCZOS).save(root/'review/labels.png')
 ins=[]
 for s in styles:ins.extend(['-i',str(root/'out'/(s+'.mp4'))])
 graph=''.join(f'[{i}:v]scale=540:960:flags=lanczos,setsar=1[v{i}];' for i in range(4))
 graph+='[v0][v1][v2][v3]xstack=inputs=4:layout=0_0|540_0|0_960|540_960[comp];[comp][4:v]overlay=0:0:format=auto,format=yuv420p[v]'
 sp.run(['ffmpeg','-hide_banner','-loglevel','error','-y',*ins,'-i',str(root/'review/labels.png'),
         '-filter_complex',graph,'-map','[v]','-map','0:a:0','-c:v','libx264','-preset','fast',
         '-crf','15','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
         '-c:a','copy','-t',str(duration),'-movflags','+faststart',str(root/'out'/'compare.mp4')],check=True)
if __name__=='__main__':compare()
