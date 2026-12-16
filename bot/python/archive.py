"""Copies an approved video to the NAS and proves that each copy is right.

  .venv/bin/python bot/python/archive.py <types> <share> <folder inside it> <name>=<file> ...
  .venv/bin/python bot/python/archive.py <types> <share> <folder inside it> --check <name> ...
  .venv/bin/python bot/python/archive.py <types> <share> <folder inside it> --fetch <name>=<file> ...

<types> are the filesystems that count as the NAS, such as cifs,smb3. A share that isn't mounted is a plain folder on
this machine's own disk, where a copy would look fine and the originals would then be deleted. So the filesystem is
checked first, and every file has to land on it. --check copies nothing: it says whether the files are on the NAS.
--fetch goes the other way and copies files back. A name that ends with / is a whole folder, if there is one.
--keep <label> before the files keeps an earlier final.mp4 and post.md, as final-<label>.mp4 and post-<label>.md.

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

def copy(source, target, device=None):
    h = hashlib.sha256()
    with open(source, 'rb') as i, open(target, 'wb') as o:
        if device is not None and os.fstat(o.fileno()).st_dev != device: raise OSError('the NAS was disconnected during the copy')
        while data := i.read(CHUNK): h.update(data); o.write(data)
        o.flush(); os.fsync(o.fileno())
        os.posix_fadvise(o.fileno(), 0, 0, os.POSIX_FADV_DONTNEED)      # so the check below reads the NAS, not this machine's memory
    return h.hexdigest()

def digest(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        while data := f.read(CHUNK): h.update(data)
    return h.hexdigest()

def fetch(types, share, folder, pairs):
    try:
        device = require_nas(share, types); files = []
        for name, path in (p.split('=', 1) for p in pairs):
            source, target = share / folder / name, Path(path)
            if not name.endswith('/'): files.append((source, target))
            elif source.is_dir(): target.mkdir(parents=True, exist_ok=True); files += [(f, target / f.name) for f in source.iterdir() if f.is_file() and f.suffix != '.part']
        for source, _ in files:
            if not source.exists(): require_nas(share, types); sys.exit(f'{source.name} is not in the archive at {share / folder}')
        for source, target in files:
            if source.stat().st_dev != device: raise OSError('the NAS was disconnected during the copy')
            part = target.with_name(target.name + '.part'); want = copy(source, part)
            if digest(part) != want: raise OSError(f'the copy of {source.name} came back different')
            os.replace(part, target)
    except OSError as e: print(e, file=sys.stderr); sys.exit(NAS_PROBLEM)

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
    if pairs[0] == '--fetch': return fetch(types, share, folder, pairs[1:])
    label = None
    if pairs[0] == '--keep': label, pairs = pairs[1], pairs[2:]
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
            if label and name in ('final.mp4', 'post.md') and target.exists():
                old = target.with_name(f'{target.stem}-{label}{target.suffix}')
                if not old.exists(): os.replace(target, old)      # it exists if an earlier try got this far
            os.replace(part, target)
    except OSError as e:
        print(e, file=sys.stderr); sys.exit(NAS_PROBLEM)

if __name__ == '__main__': main()
