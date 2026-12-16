/** What can be typed while a transcript is being checked. Plain code: nothing here needs the AI. */

const TIME = String.raw`(\d{1,3}):([0-5]?\d(?:[.,]\d+)?)`;
const seconds = (minutes: string, rest: string) => Number(minutes) * 60 + Number(rest.replace(",", "."));

/** "cut 0:47–0:48", also with "to" or tenths of a second. "unclear" if it starts like one but can't be read. Null if it's something else. */
export function parseCut(text: string): { start: number; end: number } | "unclear" | null {
  const found = text.trim().match(new RegExp(String.raw`^cut\s+(?:from\s+)?${TIME}\s*(?:-|–|—|to|until)\s*${TIME}[\s.!]*$`, "i"));
  if (found) return { start: seconds(found[1]!, found[2]!), end: seconds(found[3]!, found[4]!) };
  return /^cut\s+(from\s+)?\d/i.test(text.trim()) ? "unclear" : null;
}

/** A phrase to look for, and the rough time if there's one: "and it ends", "and it ends 0:47", "around 0:47: and it ends". */
export function parsePhrase(text: string): { phrase: string; about: number | null } {
  const quoted = text.match(/["“”]([^"“”]+)["“”]/)?.[1];
  const time = text.match(new RegExp(String.raw`(?:[,(]\s*)?(?:\b(?:at|around|about|near)\s+|[~@]\s*)*\b${TIME}(?!\d)\)?:?`, "i"));
  // Only a time at either end is meant as one. "5:30" can also be something that was said.
  const rest = time && !quoted ? [text.slice(0, time.index), text.slice(time.index! + time[0].length)] : null;
  const isTime = time && (quoted ? !quoted.includes(time[0].trim()) : rest!.some((part) => !/[\p{L}\p{N}]/u.test(part)));
  const phrase = quoted ?? (isTime ? rest!.join(" ") : text);
  return { phrase: phrase.replace(/\s+/g, " ").replace(/^[\s,.:;'‘’-]+|[\s,:;'‘’-]+$/g, ""), about: isTime ? seconds(time[1]!, time[2]!) : null };
}

/** A message like: you missed that I say "and it ends" twice. */
export const tellsOfRepeat = (text: string): boolean =>
  /["“”][^"“”]+["“”]/.test(text) && /\b(twice|two times|again|repeat\w*|double\w*|duplicate\w*|(\d+|three|four) times)\b/i.test(text.replace(/["“”][^"“”]+["“”]/g, " "));

/** "Turn the stats check off", "stop checking the stats", "enable stats checks". Null if it's something else. */
export function parseStatsSwitch(text: string): "on" | "off" | null {
  const said = text.trim().toLowerCase();
  if (said.length > 80 || /\b(don'?t|do not|not|never)\b/.test(said) || !/\bstat(s|istics)?\b/.test(said) || !/\bcheck(s|ing)?\b/.test(said)) return null;
  if (/\b(disable|stop)\b/.test(said) || (/\b(turn|switch|toggle|put)\b/.test(said) && /\boff\b/.test(said))) return "off";
  if (/\benable\b/.test(said) || (/\b(turn|switch|toggle|put)\b/.test(said) && /\bon\b/.test(said))) return "on";
  return null;
}
