"""Copies an approved video to the NAS and proves that each copy is right.

  .venv/bin/python bot/python/archive.py <share> <folder inside it> <name>=<file> ...

Each file is written under a temporary name, pushed to the NAS, read back and compared, and only then gets its
real name. Exit code 75 means the NAS is the problem, so it's worth trying again later."""
import hashlib, os, sys
from pathlib import Path
CHUNK = 1 << 20
NAS_PROBLEM = 75

def copy(source, target):
    h = hashlib.sha256()
    with open(source, 'rb') as i, open(target, 'wb') as o:
        while data := i.read(CHUNK): h.update(data); o.write(data)
        o.flush(); os.fsync(o.fileno())
        os.posix_fadvise(o.fileno(), 0, 0, os.POSIX_FADV_DONTNEED)      # so the check below reads the NAS, not this machine's memory
    return h.hexdigest()

def digest(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        while data := f.read(CHUNK): h.update(data)
    return h.hexdigest()

def main():
    share, folder, *pairs = sys.argv[1:]; share = Path(share)
    files = [(name, Path(path)) for name, path in (p.split('=', 1) for p in pairs)]
    for _, path in files:
        if not path.is_file(): sys.exit(f'{path} is missing, so nothing was archived')
    try:
        # With the share unmounted, its folder is just an empty one on this machine's own disk.
        if share.stat().st_dev == os.stat(__file__).st_dev: raise OSError(f'{share} is not mounted')
        for name, path in files:
            target = share / folder / name; part = target.with_name(target.name + '.part')
            target.parent.mkdir(parents=True, exist_ok=True)
            want = copy(path, part)
            if part.stat().st_size != path.stat().st_size or digest(part) != want: raise OSError(f'the copy of {name} came back different')
            os.replace(part, target)
    except OSError as e:
        print(e, file=sys.stderr); sys.exit(NAS_PROBLEM)

if __name__ == '__main__': main()
