# HyperFrames, for the sports channel's hyper kit

`npm ci` in this folder installs it. It's apart from the bot's own packages: without this folder, the bot and the classic kit still work.

- `stage.mjs` draws the films of `videos/sports/_house-hyper`. A film is a web page that's drawn from its time, the way HyperFrames does it. This records those pages itself, because HyperFrames' own recorder took 0.65 seconds a frame on this server and this takes 0.15 to 0.2. The browser is the one HyperFrames installs (`node_modules/.bin/hyperframes browser ensure`).
- HyperFrames reports its use to its makers unless it's told not to. `stage.mjs` always sets `HYPERFRAMES_NO_TELEMETRY=1` and `DO_NOT_TRACK=1`. Set them too when you run it by hand.
- The films have no network. Anything they ask for outside their own folder is refused.
- `HYPER_PAGES` is how many pages draw at once (4), and `HYPER_BROWSER` another browser to use.
- It uses the server's graphics chip if the bot's user is in the `render` group, and the processor otherwise.
