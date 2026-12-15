"""Designed stereo sound. Original miniature score with shutter, paper, and signature cues."""
import numpy as np, wave
from shots import duration, styles, root
def score(st):
 rate=48000
 n=int(rate*duration)
 rng=np.random.default_rng(803+st)
 y=np.zeros((n,2),float)
 def add(beat,length,waveform,pan=0):
  i=max(0,int(beat*rate))
  j=min(n,i+round(length*rate))
  if j<=i:return
  t=np.arange(j-i)/rate
  sig=waveform(t)*np.minimum(1,t*2200)*np.clip((t[-1]-t)*125,0,1)
  y[i:j]+=sig[:,None]*np.sqrt([1-pan,1+pan])
 def snd(x):return np.sin(x*2*np.pi)
 def click(t,power,pitch,pan):
  def tick(a):
   u=rng.normal(0,1,len(a))
   f=pitch*[1,.63,1.55,.76][st]
   snap=np.exp(-140*a)*u*[.34,.08,.11,.38][st]
   return power*(snap+np.exp(-49*a)*(snd(f*a+.36*(1-np.exp(-270*a)))+.32*snd(f*2.22*a))+.21*np.exp(-117*a)*snd(f*3.8*a))
  add(t,.115,tick,pan)
 def tone(t,f,power,decay,pan):
  def note(a):
   attack=[.027,.007,.009,.010][st]
   return power*(1-np.exp(-a/attack))*np.exp(-a/decay)*(snd(f*a)+[.19,.44,.06,.33][st]*snd(2.001*f*a)*np.exp(-6*a)+.13*snd(3*f*a)*np.exp(-13*a))
  add(t,decay*6,note,pan)
 def hush(t,length,power,pan):
  def generate(a):
   noise=rng.normal(size=len(a))
   filtered=np.convolve(noise,np.ones(10)/10,mode='same')-np.convolve(noise,np.ones(65)/65,mode='same')
   return power*filtered*np.sin(np.pi*a/length)**2
  add(t,length,generate,pan)

 # Cue-specific arrangements. Frequencies use twelve-tone equal temperament.
 def note(n):return 440*2**((n-69)/12)
 def pluck(t,m,g,decay,pan=0):
  f=note(m)
  def sound(a):
   phase=f*a+.032*(1-np.exp(-58*a))
   base=snd(phase)
   if st==0:
    base=base+.38*snd(phase*2.002)*np.exp(-3*a)+.17*snd(phase*3.006)*np.exp(-4*a)+.073*snd(phase*5.009)*np.exp(-7*a)
   if st==1:
    base=(np.tanh(5*base)+.22*snd(phase*2))/1.2
   if st==2:
    base=base+.55*snd(phase*2.973)*np.exp(-10*a)+.23*snd(phase*4.055)*np.exp(-23*a)
   if st==3:
    base=base+.21*snd(phase*.9987)+.27*snd(phase*2.005)*np.exp(-a*3)+.12*snd(phase*3.002)*np.exp(-5*a)
   return g*base*(1-np.exp(-a/[.004,.002,.0025,.009][st]))*np.exp(-a/decay)
  add(t,decay*(2.25 if st==1 else 5),sound,pan)
 key=[130.81,146.83,110,98][st]
 for j,cue in enumerate([.016,1.64,4.18,7.24,9.72,11.65,13.67]):
  if st==0:
   chord=[(48,64,67,71,74),(45,60,64,67,72),(41,57,60,64,67),(43,59,62,65,69),(45,60,64,67,72),(43,59,62,65,69),(48,64,67,71,76)][j]
   for k,m in enumerate(chord):pluck(cue+k*.057,m,.107/(1+.23*k),.681 if not k else .419,-.24+.12*k)
   if j<6:
    for k in [0,1,2]:pluck(cue+.741+k*.201,chord[4-k],.049,.263,.17-.103*k)
    hush(cue+.32,.146,.026,-.4);hush(cue+.94,.151,.023,.33)
   if j in [1,3,4]:hush(cue-.22,.341,.027,.21)
  if st==1:
   baseNote=[50,47,43,45,50,45,50][j]
   steps=[0,7,12,16 if j!=1 else 15,19]
   for k in range(5):pluck(cue+k*.074,baseNote+steps[k],.049,.084,(k-2)*.122)
   if j<6:
    for k in range(3):
     tone(cue+.425+k*.326,note(baseNote-12+(k%2)*7),.11,.176,.04)
     pluck(cue+.56+k*.326,baseNote+steps[k+1],.021,.087,-.14)
   else:
    for k,m in enumerate([73,76,78,81]):pluck(cue+.386+.068*k,m,.042,.147,.28)
  if st==2:
   r=[57,52,54,50,57,52,57][j]
   for k,interval in enumerate([0,7,12,16 if j!=2 else 15]):
    pluck(cue+.143*k,r+interval,.089-k*.011,.229,.181*(-1)**k)
   if j<6:
    pluck(cue+.845,r-12,.128,.286,-.17);pluck(cue+1.123,r+7,.054,.223,.21)
   else:pluck(cue+.564,81,.064,.244,.025)
  if st==3:
   chord=[(43,59,62,66,69),(40,55,59,62,66),(45,60,64,67,71),(38,54,60,64,69),(43,59,62,66,69),(38,54,60,64,69),(43,59,64,66,69)][j]
   pluck(cue,chord[0],.116,.692,-.273)
   for k,m in enumerate(chord[1:]):pluck(cue+.082+k*.018,m,.041,.576,.128+.068*k)
   if j<6:
    pluck(cue+.899,chord[0]+7,.083,.394,-.19)
    pluck(cue+1.138,chord[3],.047,.357,.146)
    hush(cue+.288,.372,.06,.356);hush(cue+.868,.272,.048,-.32)
   else:pluck(cue+.48,74,.061,.595,.19)
 if st==0:
  for t in [0,4.33,9.11]:hush(t,4.76,.031,.125)
 if st==2:
  for k in range(28):click(.31+.507*k,.022,640+100*(k%2),.23*(-1)**k)
 # Camera, ceramic, paper on wood, pen picked up from the table.
 for t,gain,freq,side in [(.133,.114,339,-.45),(.168,.066,783,-.4),(.246,.105,428,-.32),(1.697,.05,742,-.32),(4.23,.06,350,.02),(5.80,.126,242,.2),(7.35,.057,464,-.1),(10.27,.073,450,.32),(11.44,.105,540,.35),(11.52,.08,840,.37),(12.16,.077,990,-.06),(13.612,.05,742,.1)]:click(t,gain,freq,side)
 hush(.086,.195,.22,-.42)
 for h in [1,1.618,2.81]:tone(1.232,1046.5*h,.010/h,.164,.27)
 hush(4.32,1.41,.089,-.075);hush(5.24,.59,.067,.22)
 tone(10.16,key*3,.053,.249,.23)
 # Short irregular strokes follow the advancing signature.
 def ink(a):
  x=rng.normal(size=len(a))
  low=np.convolve(x,np.ones(5)/5,mode='same')
  lower=np.convolve(x,np.ones(27)/27,mode='same')
  return .092*(low-lower)*(.55+.37*snd(11*a+.54*snd(2*a))+.14*snd(27*a))*np.sin(np.pi*a/1.413)**.7
 add(12.16,1.413,ink,.12)
 tone(13.67,key*4,.069,.32,.13);tone(13.83,key*6,.048,.35,-.16)
 if st in [0,2]:
  y[5174:]+=.16*y[:-5174,::-1];y[7820:]+=.12*y[:-7820]
 env=np.minimum(1,np.arange(n)[::-1]/(rate*.18))
 y*=env[:,None]
 y=np.tanh(y*(.104/np.sqrt(np.mean(y*y))))*.92
 fn=root/'out'/(styles[st]+'.wav')
 with wave.open(str(fn),'wb') as writer:
  writer.setparams((2,2,rate,0,'NONE','NONE'))
  writer.writeframes(np.asarray(y*32767,'<i2').tobytes())
 return fn
if __name__=='__main__':
 for st in range(4):score(st)
