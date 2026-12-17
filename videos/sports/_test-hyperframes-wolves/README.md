# Test: 15 seconds of the Wolves video in HyperFrames

Not part of the channel, and nothing uses it. It was made to see how much better a sports video can look with another renderer and a drawn world
instead of cards and charts. Read `index.html` and `assets/scene.js`: one shader draws everything, and every number comes from `data/stats.json`.

The recording, the sound, the fonts and the libraries aren't in git. To make it again:
1. `npm install` in this folder, and copy `node_modules/gsap/dist/gsap.min.js` to `assets/`.
2. Put `fonts/DelaGothicOne.ttf` from the repo in `assets/fonts/` as `DelaGothicOne-Regular.ttf`, and `Inter-ExtraBold.otf` and `Inter-SemiBold.otf` next to it.
3. Copy `voice/` from the fourth Wolves film, then run `build.py` and `sound.py` with the repo's Python.
4. `HYPERFRAMES_NO_TELEMETRY=1 npx hyperframes render . -o out/wolves-hyperframes-test.mp4 --fps 30`. It took 4½ minutes on the server.

The wolves are from PhyloPic (CC0). HyperFrames is Apache 2.0.
