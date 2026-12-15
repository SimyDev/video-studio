"""Check the deliverables and save visual review sheets at full shot changes."""
import cv2,numpy as np,subprocess,json
from shots import duration,styles,fps,root
from PIL import Image,ImageDraw
cv2.setNumThreads(1)
def check(tag):
 path=root/'out'/(tag+'.mp4')
 meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json','-show_streams','-show_format',str(path)]))
 v,a=meta['streams'][:2]
 assert (v['width'],v['height'],v['codec_name'],v['avg_frame_rate'])==(1080,1920,'h264','24/1')
 assert float(meta['format']['duration'])<=15 and abs(float(v['duration'])-duration)<.01
 assert (a['codec_name'],a['channels'])==('aac',2) and abs(float(a['duration'])-duration)<.06
 cap=cv2.VideoCapture(str(path))
 arr=[];last=None;i=0;thumbs={}
 selected=[0,27,47,71,105,126,166,194,223,247,270,292,316,353]
 while True:
  ok,img=cap.read()
  if not ok:break
  small=cv2.resize(img,(180,320),interpolation=cv2.INTER_AREA)
  if i in selected:thumbs[i]=Image.fromarray(small[:,:,::-1])
  assert np.std(small)>11
  if last is not None:arr.append(float(cv2.absdiff(small,last).mean()))
  last=small;i+=1
 cap.release()
 assert i==int(duration*fps)
 print(tag,meta['format']['duration'],'seconds',i,'frames','largest visual changes at frames',np.argsort(arr)[-5:]+1,flush=True)
 out=Image.new('RGB',(180*7,320*2))
 for j,thumb in enumerate(thumbs.values()):out.paste(thumb,(j%7*180,j//7*320))
 out.save(root/'review'/(tag+'-check.jpg'),quality=95)
if __name__=='__main__':
 for tag in styles+['compare']:check(tag)
