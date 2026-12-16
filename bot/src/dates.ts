/** The owner's time zone. "Yesterday" is a day there, wherever the server thinks it is. */
export const TIME_ZONE = "America/Chicago";

/** The day a moment falls on, as 2026-12-15. */
export const dayOf = (moment: string | Date): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(moment));

const add = (day: string, days: number): string => new Date(Date.parse(`${day}T12:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
const weekday = (day: string): string => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long" }).format(new Date(`${day}T12:00:00Z`));

/** "Dec 15", with the year if it isn't this year. */
export function shortDay(day: string, now = new Date()): string {
  const year = day.slice(0, 4) === dayOf(now).slice(0, 4) ? undefined : "numeric";
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric", year }).format(new Date(`${day}T12:00:00Z`));
}

/** Worked out here, because an AI sometimes gets dates wrong by a day. Weeks start on Monday. */
export function calendar(now = new Date()): string {
  const today = dayOf(now);
  const sinceMonday = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7;
  const monday = add(today, -sinceMonday);
  const month = `${today.slice(0, 7)}-01`;
  const lastMonthEnd = add(month, -1);
  const range = (name: string, from: string, to: string) => `${name}: ${from} to ${to}`;
  return [
    `today: ${today}, a ${weekday(today)}`,
    `yesterday: ${add(today, -1)}`,
    ...[2, 3, 4, 5, 6, 7].map((n) => `last ${weekday(add(today, -n))}, ${n} days ago: ${add(today, -n)}`),
    range("this week", monday, today),
    range("last week", add(monday, -7), add(monday, -1)),
    range("the last few days", add(today, -4), today),
    range("this month", month, today),
    range("last month", `${lastMonthEnd.slice(0, 7)}-01`, lastMonthEnd),
  ].join("\n");
}
