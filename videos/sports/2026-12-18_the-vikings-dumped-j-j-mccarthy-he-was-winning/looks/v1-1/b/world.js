/* Barefoot in Manhattan. One walk through a drawn New York, from a sunrise to the next. Every place has a file of its own: prepare(k)
   draws it once, and draw(k, t, s, t0) gives its planes, back to front. Two places can be drawn in the same frame. */
import * as avenue from './avenue.js';
import * as piers from './piers.js';
import * as spire from './spire.js';
const ROUTE = { one: avenue, two: piers, three: spire };

export function setup(k) { return Object.fromEntries(Object.entries(ROUTE).map(([name, place]) => [name, place.prepare(k)])); }

export function draw(k, t, s) {
  const { name, start } = k.at(t);
  k.finish(ROUTE[name].draw(k, t, s[name], start), { print: 0, paper: .75, grain: .045, vignette: .12, glow: .10, from: .84 });
}
