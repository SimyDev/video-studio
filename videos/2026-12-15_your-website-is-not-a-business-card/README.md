# 2026-12-15_your-website-is-not-a-business-card

Started from `videos/_house`. Clay, 21 shots, 44.4 s. Why it looks this way is in `notes.md`.

## What to reuse
All in `toybox.hpp`, which never mentions a shot or cue. It reads regions painted by `art.py`.

| Piece | Call |
|---|---|
| Browser window, returns its page | `site(space, colour)` |
| What a basic site shows, part by part | `siteParts(page, logo, photo, photo, photo, phone, about)` |
| The site with a face | `siteFace(page, mood)` |
| The site as a salesperson, with arms and legs | `seller(space, hand, hand, mood, out)` |
| Lead token | `leadTile(space, size)` |
| Big push button | `pushButton(space, label, colour, w, h, press)` |
| Business card, with or without its foot | `cardStand(space)`, `card(space)` |
| Funnel on legs | `funnel(space)` |
| Envelope, coin, magnet, wrench | `envelope`, `coin`, `magnet`, `wrench` |
| Cobweb, spider, snail | `cobweb(space, side, size)`, `spider`, `snail` |

See a model from all sides: `../../.venv/bin/python review.py turn <1-7>` (the list is at the end of `scene.hpp`).
