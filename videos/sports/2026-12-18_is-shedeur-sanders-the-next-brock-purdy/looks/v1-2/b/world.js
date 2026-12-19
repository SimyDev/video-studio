/* Prime time in ink. One small hero gets zapped from film to film, on the pages of a clear-line comic. Each place has a file of its own:
   prepare(k) draws what stays, and draw(k, t, s, t0) gives the finished page. */
import * as steps from './steps.js';
import * as grove from './grove.js';
import * as gorge from './gorge.js';
const ROUTE = { one: steps, two: grove, three: gorge };

export function setup(k) { return Object.fromEntries(Object.entries(ROUTE).map(([name, place]) => [name, place.prepare(k)])); }

export function draw(k, t, s) {
  const { name, start } = k.at(t), place = ROUTE[name];
  k.finish(place.draw(k, t, s[name], start), { print: 0, paper: .30, grain: .025, vignette: .05, glow: 0, ...place.finish });
}
