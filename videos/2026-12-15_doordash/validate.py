"""Check finished films in out/ and save a sheet of frames decoded from the actual MP4.
Fails on a wrong size, length, frame count, blank frame, missing or silent audio, or a cut that landed elsewhere."""
import json, subprocess, sys
import numpy as np
from PIL import Image
from kit import OUT_H, OUT_W, duration, ends, fps, frames, root, starts, styles
from score import loudness

def probe(path): return json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-of', 'json', '-show_streams', '-show_format', str(path)]))

def check(tag):
    path = root / 'out' / (tag + '.mp4'); meta = probe(path)
    v = next(s for s in meta['streams'] if s['codec_type'] == 'video'); a = next(s for s in meta['streams'] if s['codec_type'] == 'audio')
    assert (v['width'], v['height'], v['codec_name'], v['pix_fmt']) == (OUT_W, OUT_H, 'h264', 'yuv420p'), (v['width'], v['height'], v['codec_name'])
    assert v['avg_frame_rate'] == f'{fps}/1', v['avg_frame_rate']
    assert abs(float(v['duration']) - frames / fps) < .05 and abs(float(a['duration']) - duration) < .1, (v['duration'], a['duration'])
    assert (a['codec_name'], a['channels']) == ('aac', 2)
    sw = 180 if OUT_H > OUT_W else 320; sh = round(sw * OUT_H / OUT_W / 2) * 2
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', str(path), '-vf', f'scale={sw}:{sh}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    f, change, flat = [], [], []          # small uint8 frames, so a 90-second film stays under half a gigabyte
    while True:
        data = p.stdout.read(sw * sh * 3)
        if len(data) < sw * sh * 3: break
        im = np.frombuffer(data, 'uint8').reshape(sh, sw, 3)
        if f: change.append(float(np.abs(im.astype('int16') - f[-1]).mean()))
        if im.std() < 9: flat.append(len(f))
        f.append(im)
    assert len(f) == frames, f'{len(f)} frames decoded, expected {frames}'
    assert not flat, f'blank frames {flat[:8]}'
    change = np.array(change); cuts = [int(np.ceil(s * fps - 1e-6)) for s in starts[1:]]
    for c in cuts: assert change[c - 1] > 2.5 * np.median(change) and change[c - 1] > 3, f'no visible cut at frame {c}'
    pops = [int(i) + 1 for i in np.argsort(change)[::-1][:len(cuts) + 3] if all(abs(i + 1 - c) > 6 for c in cuts) and change[i] > .6 * min([change[c - 1] for c in cuts] or [9e9])]
    pcm = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 's16le', '-ac', '2', '-']), '<i2') / 32768
    rms, peak = float(np.sqrt(np.mean(pcm ** 2))), float(np.abs(pcm).max()); assert rms > .03, 'audio is nearly silent'; assert peak < .999, 'audio clips'
    lufs = loudness(['-i', str(path)])
    pick = [min(frames - 1, max(0, round(t * fps))) for s, e in zip(starts, ends) for t in (s + 1.01 / fps, (s + e) / 2, e - 1.5 / fps)]
    cols = 9; out = Image.new('RGB', (sw * min(cols, len(pick)), sh * ((len(pick) + cols - 1) // cols)))
    for j, i in enumerate(pick): out.paste(Image.fromarray(f[i]), (j % cols * sw, j // cols * sh))
    (root / 'review').mkdir(exist_ok=True); p = root / 'review' / f'check-{tag}.jpg'; out.save(p, quality=94)
    print(f'{tag}: ok. {frames} frames, {float(meta["format"]["duration"]):.2f}s, {int(meta["format"]["size"]) / 1e6:.1f} MB, audio {lufs:.1f} LUFS peak {peak:.2f}, cuts at frames {cuts}')
    if pops: print(f'  look at frames {pops}: they change as much as a cut. A pose or prop may be popping.')
    print(' ', p)

if __name__ == '__main__':
    for tag in sys.argv[1:] or styles: check(tag)
