/* Waiting for the call. A spark runs along a telephone line from a party in Texas to Cleveland, and every place is a stop on the line.
   Each has a file of its own: prepare(k) paints it once, and draw(k, t, s, t0) gives its planes, back to front. Two places can be drawn
   in the same frame, because none of them shares a layer with another. */
import * as ranch from './ranch.js';
import * as wires from './wires.js';
import * as bridge from './bridge.js';
const ROUTE = { one: ranch, two: wires, three: bridge };

export function setup(k) { return Object.fromEntries(Object.entries(ROUTE).map(([name, place]) => [name, place.prepare(k)])); }

export function draw(k, t, s) {
  const { name, start } = k.at(t), place = ROUTE[name];
  k.finish(place.draw(k, t, s[name], start), { print: .10, paper: .5, grain: .05, vignette: .16, glow: .2, from: .84, ...place.finish });
}
