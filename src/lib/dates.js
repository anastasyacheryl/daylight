// Dates are stored as local "YYYY-MM-DD" strings so they never shift with time zones.

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const pad = (n) => String(n).padStart(2, "0");
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

export function parse(s) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);

/** Monday of the week containing `d`. */
export const startOfWeek = (d) => addDays(d, -((d.getDay() + 6) % 7));

/** "8 Dec" */
export function shortDate(s) {
  const d = parse(s);
  return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
}

/** "Today", "Tomorrow", "In 4 days", "3 days ago"… relative to `today` (an ISO date). */
export function relDay(s, today) {
  const n = diffDays(today, s);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  return n > 0 ? `In ${n} days` : `${-n} days ago`;
}

export const byTime = (a, b) => (a.date + a.time).localeCompare(b.date + b.time);
