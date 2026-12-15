# Close a deal in person · Studies 05–08

Four original 3D café scenes follow a fictional photographer asking a café owner to book a $500 menu shoot. The dialogue is on screen. Each cut has a distinct instrumental score and synchronized effects, with no voiceover.

Each standalone film is 14.75 seconds long and contains 354 frames at 24 fps. Videos are vertical H.264 MP4s at 1080 × 1920 with AAC stereo.

| Film | Cast and art direction |
| --- | --- |
| 05 Riviera | Photographer with gold hoops and a red scarf, owner in a teal jacket, sunlit terrace |
| 06 Voxel | Photographer with headphones, owner with square glasses, neon café with pixel lettering |
| 07 Woodshop | Bearded photographer in a ribbed cap, owner with a flower in her hair, wooden joints and hand-painted details |
| 08 Deco | Photographer with a platinum bob and pearls, owner in evening wear, night skyline and brass fixtures |

`compare.mp4` shows the four new versions in sync. `all-eight.mp4` puts the original four in the top row and the new four below. This extra comparison is 2160 × 1920 for desktop viewing. Both comparisons use the Riviera track.

## Rebuilding the films

Unzip the source in a separate folder. The renderer uses clang++ with C++17, Python 3 with Pillow, NumPy and OpenCV, and FFmpeg with ffprobe and libx264. System font paths in shots.py are for macOS. The source package includes all models and music as code. It uses no external video, audio or model files.

Run in the extracted source directory.

```sh
mkdir -p out review
sh build.sh
python3 lettering.py
python3 export.py
python3 compare.py
python3 validate.py
```

The optional lettering step saves stills and contact sheets to review. To export only one film, run a command such as `python3 export.py riviera`. The comparison and verification scripts require all four films. To rebuild the optional eight-way comparison, pass the path of the earlier comparison to `python3 eight.py`.

## Editing

- The native renderer in engine.cpp handles geometry, poses and hand placement. Casts and wardrobe are in cast.hpp. Scenery and props are in sets.hpp.
- light.hpp contains material colors and shading. render.hpp handles camera projection, the shadow map and background blur. Run the build step again after editing C++ files or headers.
- shots.py defines camera moves, the proposal, signature paths and timing. The amount, days and scope are an illustrative example.
- lettering.py contains the dialogue, captions and typography. title.py contains the hand-drawn pixel alphabet. Extend the glyph table when adding new punctuation or digits.
- score.py synthesizes the instruments and sound effects at 48 kHz.
- If you change the shot lengths, keep the poses, quote, captions and music cues in sync.
