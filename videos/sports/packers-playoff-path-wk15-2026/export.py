"""Render finished films to out/. Frames are independent, so every core works on one film at a time.

  python3 export.py                 the final
  python3 export.py --draft         fast 540-wide animatic with sound, for judging timing

Runs check.py first. A film with a number that cannot be traced is never rendered.
"""
import argparse, os, subprocess, time
from concurrent.futures import ProcessPoolExecutor
for k in ('OPENBLAS_NUM_THREADS', 'VECLIB_MAXIMUM_THREADS', 'OMP_NUM_THREADS'): os.environ[k] = '1'
import check
from kit import OUT_H, OUT_W, build, duration, film, fps, frames, root, styles
from lettering import draw
from score import score

def frame(job):
    st, i, w = job
    return draw(st, i / fps, w).tobytes()

def export(st, pool, draft=False):
    t0 = time.monotonic(); name = styles[st]
    wav = score(st)                       # first, so a mistake in the sound fails before the long render
    w = round(OUT_W * (.5 if draft else film.SUPERSAMPLE) / 2) * 2
    h = round(w * OUT_H / OUT_W); h += h % 2
    ow, oh = (w, h) if draft else (OUT_W, OUT_H)
    path = root / 'out' / (name + ('-draft' if draft else '') + '.mp4')
    args = ['ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', '-y',
            '-f', 'rawvideo', '-pixel_format', 'rgb24', '-video_size', f'{w}x{h}', '-framerate', str(fps), '-i', 'pipe:0', '-i', str(wav),
            '-vf', f'scale={ow}:{oh}:out_color_matrix=bt709:flags=lanczos,format=yuv420p',
            '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
            '-c:v', 'libx264', '-preset', 'veryfast' if draft else 'fast', '-crf', '20' if draft else '15',
            '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', str(duration), str(path)]
    p = subprocess.Popen(args, stdin=subprocess.PIPE)
    batch = (os.cpu_count() or 4) * 4     # bounded, so finished frames do not pile up in memory
    try:
        for a in range(0, frames, batch):
            for data in pool.map(frame, [(st, i, w) for i in range(a, min(frames, a + batch))]): p.stdin.write(data)
            print(f'{name} {min(frames, a + batch)}/{frames} {time.monotonic() - t0:.0f}s', flush=True)
    finally:
        p.stdin.close(); code = p.wait()
    if code: raise RuntimeError(f'ffmpeg failed on {name}')
    print('wrote', path, flush=True)
    return path

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('looks', nargs='*'); ap.add_argument('--draft', action='store_true')
    a = ap.parse_args(); build(); check.main(); (root / 'out').mkdir(exist_ok=True)
    with ProcessPoolExecutor(os.cpu_count()) as pool:
        for st in [styles.index(n) for n in a.looks] or range(len(styles)): export(st, pool, a.draft)
