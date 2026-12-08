import { addDays, iso, startOfWeek } from "./lib/dates.js";
import { newId } from "./lib/hooks.js";

export const STORAGE_KEY = "daylight.v1";

export const PALETTE = ["#5B86D6", "#62A873", "#E08A3C", "#D9B44A", "#D9665B", "#8E8AC9", "#5AA6A6", "#7D8A96"];

export const PRI = {
  low: { label: "Low", color: "#A3ADA8" },
  med: { label: "Medium", color: "#E0A03C" },
  high: { label: "High", color: "#D9665B" },
};

export const PERIODS = [
  { id: "morning", name: "Morning", icon: "sunrise", def: "09:00", iconColor: "#5E9A68", bg: "linear-gradient(200deg,#CBE4CB 0%,#E2EEDF 45%,#EEF2EC 100%)" },
  { id: "afternoon", name: "Afternoon", icon: "sun", def: "14:00", iconColor: "#ffffff", bg: "linear-gradient(200deg,#BED2EE 0%,#D6E2F1 50%,#E9EEF3 100%)" },
  { id: "evening", name: "Evening", icon: "sunset", def: "19:00", iconColor: "#C98A4E", bg: "linear-gradient(200deg,#EFD6BA 0%,#F2E4D2 50%,#F3EEE6 100%)" },
  { id: "night", name: "Night", icon: "moon", def: "22:00", iconColor: "#ffffff", bg: "linear-gradient(200deg,#A6B5BA 0%,#BCC7C9 55%,#CDD5D5 100%)" },
];

export function periodOf(time) {
  const h = Number(time.slice(0, 2));
  if (h >= 5 && h < 12) return "morning";
  if (h >= 12 && h < 17) return "afternoon";
  if (h >= 17 && h < 21) return "evening";
  return "night";
}

export const THEMES = {
  daylight: { name: "Daylight", bg: "linear-gradient(115deg,#B9CDEA 0%,#D9DEE2 48%,#EFE7CF 100%)", sky: "linear-gradient(180deg,#A9BDCB 0%,#C8D3D8 55%,#E6DCCB 100%)" },
  sage: { name: "Sage", bg: "linear-gradient(115deg,#C3DCC6 0%,#DDE3DA 48%,#F0E9D4 100%)", sky: "linear-gradient(180deg,#B3C8B5 0%,#CFD9CE 55%,#E9E1CF 100%)" },
  dusk: { name: "Dusk", bg: "linear-gradient(115deg,#C9CBE4 0%,#E2DDE0 48%,#F1E1CF 100%)", sky: "linear-gradient(180deg,#B6B9CF 0%,#D6D2D8 55%,#EBD9C6 100%)" },
};

export const DEFAULT_CATS = [
  { id: "study", name: "Study", color: "#5B86D6", icon: "cap" },
  { id: "personal", name: "Personal", color: "#62A873", icon: "heart" },
  { id: "work", name: "Work", color: "#E08A3C", icon: "briefcase" },
  { id: "social", name: "Social", color: "#D9B44A", icon: "star" },
  { id: "deadline", name: "Deadlines", color: "#D9665B", icon: "flag" },
];
const BUILT_IN_CATS = DEFAULT_CATS.map((c) => c.id);
export const isBuiltInCat = (id) => BUILT_IN_CATS.includes(id);
export const FALLBACK_CAT = { name: "Other", color: "#7D8A96", icon: "sparkle" };

export const NOTIFICATIONS = [
  { key: "brief", label: "Morning briefing", sub: "Your day at 7:30" },
  { key: "remind", label: "Event reminders", sub: "15 minutes before" },
  { key: "habit", label: "Habit nudges", sub: "A gentle evening check-in" },
  { key: "wrapped", label: "Monthly wrapped", sub: "On the last day of the month" },
];

const DEFAULT_PROFILE = {
  name: "",
  theme: "daylight",
  notif: { brief: true, remind: true, habit: true, wrapped: false },
  goals: [],
  reflections: {},
};

/** Sample data shown on first launch (from the Claude Design prototype). */
export function seed() {
  const today = new Date();
  const D = (n) => iso(addDays(today, n));
  let id = 1;
  const ev = (offset, time, title, desc, cat, priority, done, extra) => ({
    id: `e${id++}`, date: D(offset), time, title, desc, cat, priority, done: Boolean(done), note: "", ...extra,
  });
  const events = [
    ev(0, "07:30", "Morning run", "5 km along the river", "personal", "low", true),
    ev(0, "09:00", "Deep work", "Thesis chapter 3 — literature review", "study", "high", true, { note: "Prioritise sources from 2019 onwards. Draft the summary table." }),
    ev(0, "10:00", "Meeting", "Product Launch UX", "work", "med", false, { people: ["H", "A"], extra: 6 }),
    ev(0, "13:00", "Lunch with Maya", "Little Fern, Oak Street", "social", "low", false),
    ev(0, "15:30", "Design review", "Final pass on onboarding flow", "work", "high", false),
    ev(0, "18:30", "Pilates", "Studio Nine — mat class", "personal", "med", false),
    ev(0, "21:30", "Read & journal", "Twenty pages, three lines", "personal", "low", false),
    ev(-1, "10:00", "Design Review", "Checkout redesign", "work", "med", true),
    ev(-1, "14:00", "Discussion", "Discuss launch timeline", "work", "med", true),
    ev(-1, "16:30", "Meeting Preparation", "Designer Team", "work", "low", true),
    ev(-3, "11:00", "Coffee with Leo", "Catch-up at Common Room", "social", "low", true),
    ev(-6, "09:00", "Statistics quiz", "Chapter 4", "study", "high", true),
    ev(-9, "19:00", "Typography workshop", "Evening session", "study", "med", true),
    ev(-12, "18:00", "Gym", "Upper body", "personal", "low", false),
    ev(1, "09:00", "Statistics lecture", "Room B12", "study", "med", false),
    ev(1, "19:30", "Dinner with parents", "Bring dessert", "social", "low", false),
    ev(2, "11:00", "VC preparation", "A301 — meeting room", "work", "high", false),
    ev(4, "23:00", "Essay deadline", "Modern design history, 2,500 words", "deadline", "high", false),
    ev(6, "12:00", "Mom's birthday", "Pick up flowers", "social", "high", false),
    ev(9, "10:00", "Statistics midterm", "Hall A — bring calculator", "study", "high", false),
    ev(12, "17:00", "Portfolio submission", "Final PDF + case studies", "deadline", "high", false),
    ev(15, "20:00", "Concert", "With Sam & Ana", "social", "med", false),
    ev(19, "09:30", "Quarterly planning", "Team offsite", "work", "med", false),
  ];
  const habits = [
    ["Drink 2L water", "#5B86D6"], ["Read 20 pages", "#E08A3C"], ["Meditate", "#62A873"],
    ["Move 30 minutes", "#D9B44A"], ["Phone down by 22:00", "#8E8AC9"],
  ].map(([name, color], i) => {
    const log = {};
    for (let d = 1; d <= 50; d++) if ((i * 7 + d * 13 + d * d) % 10 < 8 - i || d < 6 - i) log[D(-d)] = true;
    if (i < 2) log[D(0)] = true;
    return { id: `h${i + 1}`, name, color, log };
  });
  const profile = {
    ...DEFAULT_PROFILE,
    name: "Hana Kim",
    goals: [
      { id: "g1", text: "Finish thesis draft", done: false },
      { id: "g2", text: "Run a 10K", done: false },
      { id: "g3", text: "Read two books this month", done: true },
    ],
  };
  return { events, habits, cats: DEFAULT_CATS, profile, dayNotes: { [D(0)]: "Call the landlord about the heater." } };
}

// ---- Validation: anything odd in storage or an imported backup is fixed or dropped ----

const isIso = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isTime = (v) => typeof v === "string" && /^\d{2}:\d{2}$/.test(v);
const isColor = (v) => typeof v === "string" && /^#[0-9a-f]{3,8}$/i.test(v);
const str = (v, fallback = "") => (typeof v === "string" ? v : fallback);
const has = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k);
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

export function normalizeState(d) {
  if (!d || typeof d !== "object" || !Array.isArray(d.events)) return null;

  const events = d.events
    .filter((e) => e && typeof e.title === "string" && isIso(e.date))
    .map((e) => ({
      id: e.id != null ? String(e.id) : newId("e"),
      date: e.date,
      time: isTime(e.time) ? e.time : "09:00",
      title: e.title,
      desc: str(e.desc),
      cat: str(e.cat) || "personal",
      priority: has(PRI, e.priority) ? e.priority : "med",
      done: Boolean(e.done),
      note: str(e.note),
      ...(Array.isArray(e.people) && { people: e.people.filter((p) => typeof p === "string").slice(0, 3) }),
      ...(Number.isFinite(e.extra) && { extra: e.extra }),
    }));

  const habits = (Array.isArray(d.habits) ? d.habits : [])
    .filter((h) => h && typeof h.name === "string")
    .map((h, i) => ({
      id: h.id != null ? String(h.id) : newId("h"),
      name: h.name,
      color: isColor(h.color) ? h.color : PALETTE[i % PALETTE.length],
      log: Object.fromEntries(Object.entries(obj(h.log)).filter(([k, v]) => isIso(k) && v).map(([k]) => [k, true])),
    }));

  const cats = (Array.isArray(d.cats) ? d.cats : [])
    .filter((c) => c && typeof c.id === "string" && typeof c.name === "string")
    .map((c) => ({ id: c.id, name: c.name, color: isColor(c.color) ? c.color : PALETTE[7], icon: str(c.icon, "sparkle") }));

  const p = obj(d.profile);
  const profile = {
    name: str(p.name).slice(0, 60),
    theme: has(THEMES, p.theme) ? p.theme : "daylight",
    notif: Object.fromEntries(Object.entries(DEFAULT_PROFILE.notif).map(([k, v]) => [k, typeof obj(p.notif)[k] === "boolean" ? p.notif[k] : v])),
    goals: (Array.isArray(p.goals) ? p.goals : [])
      .filter((g) => g && typeof g.text === "string")
      .map((g) => ({ id: g.id != null ? String(g.id) : newId("g"), text: g.text, done: Boolean(g.done) })),
    reflections: Object.fromEntries(Object.entries(obj(p.reflections)).filter(([, v]) => typeof v === "string")),
  };

  const dayNotes = Object.fromEntries(Object.entries(obj(d.dayNotes)).filter(([k, v]) => isIso(k) && typeof v === "string"));

  return { events, habits, cats: cats.length ? cats : DEFAULT_CATS, profile, dayNotes };
}

/**
 * Data saved by the earlier version of this app (separate tasks/habits keys) is
 * carried over the first time the new version runs.
 */
export function migrateLegacy() {
  try {
    const tasks = JSON.parse(localStorage.getItem("daylight_tasks"));
    if (!Array.isArray(tasks)) return null;
    const oldHabits = JSON.parse(localStorage.getItem("daylight_habits"));
    const settings = obj(JSON.parse(localStorage.getItem("daylight_settings")));
    const CAT = { Study: "study", Personal: "personal", Projects: "work", Health: "personal", Social: "social", Other: "personal" };
    const PRIO = { Low: "low", Medium: "med", High: "high" };
    const monday = startOfWeek(new Date());
    const daysToLog = (days) =>
      Object.fromEntries((Array.isArray(days) ? days : []).flatMap((on, i) => (on ? [[iso(addDays(monday, i)), true]] : [])));

    return normalizeState({
      events: tasks.map((t) => ({ ...t, desc: t.description, cat: CAT[t.category] || "personal", priority: PRIO[t.priority] || "med" })),
      habits: (Array.isArray(oldHabits) ? oldHabits : []).map((h, i) => ({
        ...h, color: PALETTE[i % PALETTE.length], log: h.log || daysToLog(h.days),
      })),
      cats: DEFAULT_CATS,
      profile: { name: str(settings.name) },
      dayNotes: {},
    });
  } catch {
    return null;
  }
}
