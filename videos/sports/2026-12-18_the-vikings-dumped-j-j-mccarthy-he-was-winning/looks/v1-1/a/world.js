/* The barefoot case. One night that a detective spends on a trail of bare footprints, from a diner in the snow to the courthouse at
   first light. Every place has a file of its own: prepare(k) paints it once, and draw(k, t, s, t0) gives its layers, back to front.
   Two places can be drawn in the same frame, because none of them shares a layer with another. */
import * as diner from './diner.js';
import * as cards from './cards.js';
import * as court from './court.js';
const ROUTE = { one: diner, two: cards, three: court };

export function setup(k) { return Object.fromEntries(Object.entries(ROUTE).map(([name, place]) => [name, place.prepare(k)])); }

export function draw(k, t, s) {
  const { name, start } = k.at(t), place = ROUTE[name];
  k.finish(place.draw(k, t, s[name], start), { print: .34, paper: .45, grain: .07, vignette: place.dark ?? .5, glow: place.glow ?? .42, from: .66 });
}
