import { DAYS, MONTHS, addDays, iso, pad, parse } from "./dates.js";

/** Consecutive days a habit was done, ending today (or yesterday if today isn't ticked yet). */
export function habitStreak(habit, now) {
  let day = habit.log[iso(now)] ? now : addDays(now, -1);
  let n = 0;
  while (habit.log[iso(day)]) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

export const bestStreak = (habits, now) => habits.reduce((m, h) => Math.max(m, habitStreak(h, now)), 0);

/** Share of days so far this month on which the habit was done. */
export function monthPct(habit, now) {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const days = now.getDate();
  let n = 0;
  for (let i = 0; i < days; i++) if (habit.log[iso(addDays(start, i))]) n++;
  return Math.round((n / days) * 100);
}

export const habitConsistency = (habits, now) =>
  habits.length ? Math.round(habits.reduce((a, h) => a + monthPct(h, now), 0) / habits.length) : 0;

/** The next thing to focus on today: the first open activity from an hour ago onwards. */
export function heroEvent(todayEvents, now) {
  const anHourAgo = `${pad(Math.max(0, now.getHours() - 1))}:${pad(now.getMinutes())}`;
  return todayEvents.find((e) => !e.done && e.time >= anHourAgo) || todayEvents.find((e) => !e.done) || null;
}

/** Upcoming open activities that matter: high priority or deadlines. `sorted` must be sorted by time. */
export const importantEvents = (sorted, today) =>
  sorted.filter((e) => e.date > today && !e.done && (e.priority === "high" || e.cat === "deadline"));

/** Everything the "Monthly wrapped" card and sheet show, for the current month. */
export function monthWrap({ events, habits, profile }, now) {
  const today = iso(now);
  const monthKey = today.slice(0, 7);
  const monthEvents = events.filter((e) => e.date.slice(0, 7) === monthKey);
  const done = monthEvents.filter((e) => e.done);
  const consistency = habitConsistency(habits, now);
  const streak = bestStreak(habits, now);

  const perDay = {};
  done.forEach((e) => { perDay[e.date] = (perDay[e.date] || 0) + 1; });
  const best = Object.keys(perDay).sort((a, b) => perDay[b] - perDay[a])[0];

  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  let perfectDays = 0;
  for (let i = 0; i < now.getDate(); i++) {
    const s = iso(addDays(start, i));
    if (habits.length && habits.every((h) => h.log[s])) perfectDays++;
  }

  const achievements = [];
  if (streak >= 3) achievements.push(`${streak} days in a row on a habit`);
  if (perfectDays) achievements.push(`${perfectDays} perfect habit ${perfectDays === 1 ? "day" : "days"}`);
  if (done.length >= 5) achievements.push(`${done.length} activities wrapped up`);
  const goalsDone = profile.goals.filter((g) => g.done).length;
  if (goalsDone) achievements.push(`${goalsDone} personal goal${goalsDone > 1 ? "s" : ""} reached`);
  if (!achievements.length) achievements.push("Your first win is one tap away");

  return {
    month: MONTHS[now.getMonth()],
    done: done.length,
    habit: consistency,
    streak,
    achievements,
    tiles: [
      { v: done.length, l: "Tasks completed" },
      { v: monthEvents.length, l: "Activities scheduled" },
      { v: best ? `${DAYS[parse(best).getDay()].slice(0, 3)} ${parse(best).getDate()}` : "—", l: "Most productive day" },
      { v: monthEvents.filter((e) => e.date > today && (e.cat === "deadline" || e.priority === "high")).length, l: "Deadlines ahead" },
      { v: `${consistency}%`, l: "Habit consistency" },
      { v: perfectDays, l: "Perfect habit days" },
    ],
  };
}

