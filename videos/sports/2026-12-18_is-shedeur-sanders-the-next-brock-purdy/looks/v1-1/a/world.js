/* Left at the pound. A paper theatre that a brown dog runs through, from the show ring to the ice of Lake Erie. Every place has a file
   of its own: prepare(k) cuts it once, and draw(k, t, s, t0) stacks its layers, back to front. Two places can be drawn in the same
   frame, because none of them shares a layer with another. */
import * as ring from './ring.js';
import * as orchard from './orchard.js';
import * as ice from './ice.js';
const ROUTE = { one: ring, two: orchard, three: ice };

export function setup(k) { return Object.fromEntries(Object.entries(ROUTE).map(([name, place]) => [name, place.prepare(k)])); }

export function draw(k, t, s) {
  const { name, start } = k.at(t), place = ROUTE[name];
  k.finish(place.draw(k, t, s[name], start), { print: 0, paper: .35, grain: .03, vignette: .3, glow: .25, from: .8, ...place.finish });
}
