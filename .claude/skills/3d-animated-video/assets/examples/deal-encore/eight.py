"""Assemble the two comparison cuts into two rows of four, preserving their labels."""
import argparse
import subprocess as sp
from pathlib import Path
root=Path(__file__).resolve().parent
def eight(previous):
 src=str(root/'out'/'compare.mp4')
 graph=(''.join(f'[{i}:v]split=2[a{i}][b{i}];[a{i}]crop=1080:960:0:0[c{i}];[b{i}]crop=1080:960:0:960[d{i}];' for i in (0,1))+
         '[c0][d0][c1][d1]xstack=inputs=4:layout=0_0|1080_0|0_960|1080_960,format=yuv420p[v]')
 sp.run(['ffmpeg','-v','error','-y','-i',previous,'-i',src,'-filter_complex',graph,
         '-map','[v]','-map','1:a','-c:v','libx264','-crf','16','-preset','veryfast','-c:a','copy',
         '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-t','14.75','-movflags','+faststart',
         str(root/'out'/'all-eight.mp4')],check=True)
if __name__=='__main__':
 parser=argparse.ArgumentParser()
 parser.add_argument('previous',help='First four-way comparison MP4')
 eight(parser.parse_args().previous)
