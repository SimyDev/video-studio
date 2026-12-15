"""Copies an approved video to the NAS and proves that each copy is right.

  .venv/bin/python bot/python/archive.py <types> <share> <folder inside it> <name>=<file> ...
  .venv/bin/python bot/python/archive.py <types> <share> <folder inside it> --check <name> ...

<types> are the filesystems that count as the NAS, such as cifs,smb3. A share that isn't mounted is a plain folder on
this machine's own disk, where a copy would look fine and the originals would then be deleted. So the filesystem is
checked first, and every file has to land on it. --check copies nothing: it says whether the files are on the NAS.

Each file is written under a temporary name, pushed to the NAS, read back and compared, and only then gets its
real name. Exit code 75 means the NAS is the problem, so it's worth trying again later."""
import hashlib, os, sys
from pathlib import Path
CHUNK = 1 << 20
NAS_PROBLEM = 75

def filesystem(path):
    """The type of the filesystem that holds a path, as the kernel sees it."""
    path = Path(os.path.realpath(path)); best = (-1, None)
    for line in open('/proc/self/mountinfo'):
        left, right = line.split(' - ', 1)
        point = Path(left.split()[4].encode().decode('unicode_escape'))
        if path.is_relative_to(point) and len(point.parts) >= best[0]: best = (len(point.parts), right.split()[0])     # of two on one point, the later is on top
    return best[1]

def require_nas(share, types):
    os.listdir(share)      # makes an automount connect
    kind = filesystem(share)
    if kind not in types: raise OSError(f'{share} is not the NAS: it is on a {kind} filesystem, not {" or ".join(types)}. The share is probably not mounted')
    return os.stat(share).st_dev

def copy(source, target, device):
    h = hashlib.sha256()
    with open(source, 'rb') as i, open(target, 'wb') as o:
        if os.fstat(o.fileno()).st_dev != device: raise OSError('the NAS was disconnected during the copy')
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
    types, share, folder, *pairs = sys.argv[1:]; types = types.split(','); share = Path(share)
    if pairs[0] == '--check':
        try:
            device = require_nas(share, types)
            for name in pairs[1:]:
                info = (share / folder / name).stat()
                if info.st_dev != device or not info.st_size: raise OSError(f'{name} is not on the NAS')
        except OSError as e: print(e, file=sys.stderr); sys.exit(NAS_PROBLEM)
        return
    files = [(name, Path(path)) for name, path in (p.split('=', 1) for p in pairs)]
    for _, path in files:
        if not path.is_file(): sys.exit(f'{path} is missing, so nothing was archived')
    try:
        device = require_nas(share, types)
        for name, path in files:
            target = share / folder / name; part = target.with_name(target.name + '.part')
            target.parent.mkdir(parents=True, exist_ok=True)
            want = copy(path, part, device)
            if part.stat().st_size != path.stat().st_size or digest(part) != want: raise OSError(f'the copy of {name} came back different')
            os.replace(part, target)
    except OSError as e:
        print(e, file=sys.stderr); sys.exit(NAS_PROBLEM)

if __name__ == '__main__': main()
