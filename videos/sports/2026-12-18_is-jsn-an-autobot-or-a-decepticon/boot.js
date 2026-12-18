/* Starts the film in the browser. stage.mjs loads it, and nothing in here is the film's own. */
import { Kit } from './kit.js';
try {
  const data = await (await fetch('/data.json')).json();
  await Promise.all(Object.keys(data.fonts).map(async (role) => document.fonts.add(await new FontFace(role, `url(/font/${role})`).load())));
  const world = await import(`/film/${data.world}`);
  if (typeof world.draw !== 'function') throw new Error(`${data.world} has to export function draw(k, t, s)`);
  const k = new Kit(data, Number(new URLSearchParams(location.search).get('scale')) || 1, document.getElementById('view'), document.getElementById('over'));
  await k.begin(world);
  window.FILM = k.remote(); window.READY = true;
} catch (e) { window.FAILED = e?.stack?.includes(e?.message) ? e.stack : `${e?.message}\n${e?.stack ?? ''}`; }
