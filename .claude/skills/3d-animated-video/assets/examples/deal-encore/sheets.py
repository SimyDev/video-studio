from PIL import Image
def sheet(paths,cols,width,out):
 h=round(width*16/9)
 s=Image.new('RGB',(width*cols,h*((len(paths)+cols-1)//cols)))
 for i,p in enumerate(paths):
  frame=Image.open(p).resize((width,h),Image.Resampling.LANCZOS)
  s.paste(frame,((i%cols)*width,i//cols*h))
 s.save(out,quality=95)
