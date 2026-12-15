"""Transcribes a recording with the film kit's recognizer and saves the word times.

  .venv/bin/python align.py <kit folder> <recording>

Writes <recording>.words.json next to the recording, in the format voice.py reads. Copying both
files into a film's voice/ folder therefore skips a second transcription."""
import json, sys
from pathlib import Path

def main():
    kit, recording = sys.argv[1], Path(sys.argv[2])
    sys.path.insert(0, kit)
    from voice import transcribe
    words = transcribe(recording)   # stops with an error if it can't recognize the speech
    out = recording.with_suffix('.words.json'); part = out.with_suffix('.part')
    part.write_text(json.dumps([dict(word=w.strip(), start=round(float(a), 3), end=round(float(b), 3)) for w, a, b in words], ensure_ascii=False, indent=1))
    part.replace(out)

if __name__ == '__main__': main()
