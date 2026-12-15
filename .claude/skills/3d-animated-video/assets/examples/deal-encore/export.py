"""Export the four independent films. Each camera pass owns its own depth buffer."""
from concurrent.futures import ProcessPoolExecutor
import os,sys,time,subprocess
from score import score
from lettering import draw
from shots import duration,fps,styles,root

def export(st):
 t0=time.monotonic(); name=styles[st]; wav=score(st)
 film=root/'out'/(name+'.mp4')
 w=1440
 args=['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{w}x{w*16//9}','-framerate',str(fps),'-i','pipe:0','-i',str(wav),'-vf','scale=1080:1920:out_color_matrix=bt709:flags=lanczos,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-threads','2','-crf','15','-c:a','aac','-b:a','192k','-movflags','+faststart','-t',str(duration),str(film)]
 p=subprocess.Popen(args,stdin=subprocess.PIPE)
 try:
  for i in range(round(fps*duration)):
   im=draw(st,i/fps,w)
   p.stdin.write(im.tobytes())
   if (i+1)%96==0:print(name,i+1,round(time.monotonic()-t0,2),flush=True)
 finally:
  p.stdin.close()
 if p.wait()!=0: raise RuntimeError('Failed to encode '+name)
 print('complete',name,round(time.monotonic()-t0,2),flush=True)
if __name__=='__main__':
 os.environ['OPENBLAS_NUM_THREADS']='1'
 os.environ['VECLIB_MAXIMUM_THREADS']='1'
 todo=[styles.index(name) for name in sys.argv[1:]] or list(range(4))
 (root/'out').mkdir(exist_ok=True)
 with ProcessPoolExecutor(max_workers=4) as pool:list(pool.map(export,todo))
