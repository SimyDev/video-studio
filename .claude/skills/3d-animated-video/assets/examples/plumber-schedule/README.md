# How a plumber's software schedules ten jobs

A 62-second narrated explainer, 20 shots, in clay. It holds only the three files a film owns. To run it:

```sh
python3 <skill>/scripts/new_film.py <folder> --from <skill>/assets/examples/plumber-schedule
```

There is no recording, so timing is estimated. The city, crew, addresses and times are invented. 3,628,800 is 10 factorial, the orders in which one van can visit ten stops.

Worth copying:

- **One token.** A job is a yellow numbered tile in every shot: on a pin in the city, in a hand of cards, on the board. The viewer never has to relearn it.
- **Five stations for twenty shots**: city, job card, crew, counter and board, with a phone and a van used once each.
- **`Plan` and `moves` in scene.hpp**: the board is a list of states and the times they change, so any frame can be computed alone.
- **`cityBase()`** swaps the houses nearest the lens for low gardens in close-ups, so nothing blocks the subject.
- **`CUES` in film.py**: every movement hangs on a spoken word.
