/* Prime time in oils. One small hero gets zapped from film to film, and every film is a poster that somebody painted by hand. Each place
   has a file of its own: prepare(k) paints what stays, and draw(k, t, s, t0) gives the painted picture and the letters on top of it. */
import * as carpet from './carpet.js';
import * as bamboo from './bamboo.js';
import * as cliff from './cliff.js';
const ROUTE = { one: carpet, two: bamboo, three: cliff };

export function setup(k) { return Object.fromEntries(Object.entries(ROUTE).map(([name, place]) => [name, place.prepare(k)])); }

export function draw(k, t, s) {
  const { name, start } = k.at(t), place = ROUTE[name];
  k.finish(place.draw(k, t, s[name], start), { print: 0, paper: .35, grain: .02, vignette: .22, glow: .26, from: .74, ...place.finish });
}
