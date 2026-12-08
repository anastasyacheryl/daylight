import React, { useCallback, useMemo, useRef, useState } from "react";
import Icon from "./components/Icon.jsx";
import { DetailSheet, EventSheet, HabitSheet, WrappedSheet } from "./components/sheets.jsx";
import { Toast } from "./components/ui.jsx";
import { FALLBACK_CAT, STORAGE_KEY, THEMES, migrateLegacy, normalizeState, seed } from "./data.js";
import { byTime, iso, parse, shortDate } from "./lib/dates.js";
import { newId, useNow, usePersistentState, useViewport } from "./lib/hooks.js";
import { heroEvent, monthWrap } from "./lib/stats.js";
import CalendarPage from "./pages/CalendarPage.jsx";
import GoalsPage from "./pages/GoalsPage.jsx";
import HabitsPage from "./pages/HabitsPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import SchedulePage from "./pages/SchedulePage.jsx";

const NAV = [
  { id: "goals", icon: "target", label: "Goals" },
  { id: "calendar", icon: "calendar", label: "Calendar" },
  { id: "schedule", icon: "clock", label: "Schedule" },
  { id: "habits", icon: "habit", label: "Habits" },
  { id: "profile", icon: "user", label: "Profile" },
];
const DEVICE = { w: 390, h: 844 };

export default function App() {
  const now = useNow();
  const T = iso(now);
  const viewport = useViewport();
  const panelRef = useRef(null);

  const [data, setData] = usePersistentState(STORAGE_KEY, () => migrateLegacy() ?? seed(), normalizeState);
  const { events, habits, cats, profile, dayNotes } = data;
  const setKey = (key) => (fn) => setData((d) => ({ ...d, [key]: typeof fn === "function" ? fn(d[key]) : fn }));
  const setEvents = setKey("events");
  const setHabits = setKey("habits");
  const setCats = setKey("cats");
  const setProfile = setKey("profile");

  const [tab, setTab] = useState("goals");
  const [sel, setSel] = useState(T);
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [filter, setFilter] = useState("all");
  const [sheet, setSheet] = useState(null);
  const [started, setStarted] = useState(null);
  const [toast, setToast] = useState(null);
  const dismissToast = useCallback(() => setToast(null), []);

  const evs = useMemo(() => [...events].sort(byTime), [events]);
  const cat = (id) => cats.find((c) => c.id === id) || { id, ...FALLBACK_CAT };
  const theme = THEMES[profile.theme] || THEMES.daylight;

  // ---- Actions ----
  const act = {
    go(next) {
      setTab(next);
      setSheet(null);
      panelRef.current?.scrollTo({ top: 0 });
    },
    selectDate(s) {
      const d = parse(s);
      setSel(s);
      setView({ y: d.getFullYear(), m: d.getMonth() });
    },
    shiftMonth(n) {
      setView((v) => {
        const d = new Date(v.y, v.m + n, 1);
        return { y: d.getFullYear(), m: d.getMonth() };
      });
    },
    goSchedule() {
      act.selectDate(T);
      act.go("schedule");
    },
    setStarted,
    setDayNote: (date, text) => setData((d) => ({ ...d, dayNotes: { ...d.dayNotes, [date]: text } })),

    toggleDone: (id) => setEvents((es) => es.map((e) => (e.id === id ? { ...e, done: !e.done } : e))),
    patchEvent: (id, patch) => setEvents((es) => es.map((e) => (e.id === id ? { ...e, ...patch } : e))),
    openNew(preset) {
      setSheet({
        type: "event",
        draft: { id: null, title: "", desc: "", date: sel, time: "09:00", cat: filter !== "all" ? filter : "personal", priority: "med", note: "", ...preset },
      });
    },
    openEdit(id) {
      const e = events.find((x) => x.id === id);
      if (e) setSheet({ type: "event", draft: { ...e } });
    },
    openDetail: (id) => setSheet({ type: "detail", id }),
    saveEvent(draft) {
      if (draft.id) setEvents((es) => es.map((e) => (e.id === draft.id ? draft : e)));
      else setEvents((es) => [...es, { ...draft, id: newId("e"), done: false }]);
      setSheet(null);
      act.selectDate(draft.date);
    },
    deleteEvent(id) {
      const removed = events.find((e) => e.id === id);
      setEvents((es) => es.filter((e) => e.id !== id));
      setSheet(null);
      if (removed) {
        setToast({ id: newId(), message: `Deleted “${removed.title}”`, actionLabel: "Undo", onAction: () => setEvents((es) => [...es, removed]) });
      }
    },

    toggleHabit: (id, date) =>
      setHabits((hs) => hs.map((h) => {
        if (h.id !== id) return h;
        const log = { ...h.log };
        if (log[date]) delete log[date];
        else log[date] = true;
        return { ...h, log };
      })),
    openHabit: (id) => setSheet({ type: "habit", id }),
    saveHabit(values) {
      const id = sheet?.id;
      if (id) setHabits((hs) => hs.map((h) => (h.id === id ? { ...h, ...values } : h)));
      else setHabits((hs) => [...hs, { id: newId("h"), ...values, log: {} }]);
      setSheet(null);
    },
    deleteHabit(id) {
      const index = habits.findIndex((h) => h.id === id);
      const removed = habits[index];
      setHabits((hs) => hs.filter((h) => h.id !== id));
      setSheet(null);
      if (removed) {
        setToast({
          id: newId(),
          message: `Deleted “${removed.name}”`,
          actionLabel: "Undo",
          onAction: () => setHabits((hs) => [...hs.slice(0, index), removed, ...hs.slice(index)]),
        });
      }
    },

    openWrapped: () => setSheet({ type: "wrapped" }),
    exportData() {
      const backup = { app: "daylight", version: 1, exportedAt: new Date().toISOString(), ...data };
      const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }));
      Object.assign(document.createElement("a"), { href: url, download: `daylight-backup-${T}.json` }).click();
      URL.revokeObjectURL(url);
    },
    async importData(file) {
      try {
        const imported = normalizeState(JSON.parse(await file.text()));
        if (!imported) throw new Error("not a backup");
        if (!window.confirm(`Replace your current data with this backup (${imported.events.length} activities, ${imported.habits.length} habits)?`)) return;
        setData(imported);
        setFilter("all");
        setToast({ id: newId(), message: "Backup restored" });
      } catch {
        setToast({ id: newId(), message: "That file isn’t a Daylight backup" });
      }
    },
    resetSample() {
      if (!window.confirm("Reset all Daylight data to the sample set?")) return;
      setData(seed());
      setSheet(null);
      setFilter("all");
    },
  };

  // ---- Bottom bar (changes with the tab, as in the design) ----
  const todayEvs = evs.filter((e) => e.date === T);
  const habitsToday = habits.filter((h) => h.log[T]).length;
  const bar = {
    goals: { label: heroEvent(todayEvs, now) ? "Open today" : "Plan today", center: act.goSchedule, right: () => act.openNew({ date: T }) },
    calendar: { label: `Open ${shortDate(sel)}`, center: () => act.go("schedule"), right: () => act.openNew() },
    schedule: { label: `${todayEvs.filter((e) => e.done).length} of ${todayEvs.length} done today`, center: () => act.selectDate(T), right: () => act.openNew() },
    habits: { label: `${habitsToday} of ${habits.length} habits today`, center: null, right: () => act.openHabit(null) },
    profile: { label: "Monthly wrapped", center: act.openWrapped, right: act.openWrapped },
  }[tab];

  // ---- Frame: full screen on phones, a phone-sized card elsewhere ----
  const mobile = viewport.w <= 500;
  const scale = mobile ? 1 : Math.min(1, (viewport.h - 40) / DEVICE.h);

  const pageProps = { evs, cats, cat, now, act };
  const detailEvent = sheet?.type === "detail" ? events.find((e) => e.id === sheet.id) : null;
  const editingHabit = sheet?.type === "habit" && sheet.id ? habits.find((h) => h.id === sheet.id) : null;

  return (
    <div className="stage">
      <div
        className={`device ${mobile ? "is-mobile" : ""}`}
        style={{ "--theme-bg": theme.bg, "--theme-sky": theme.sky, ...(mobile ? {} : { transform: `scale(${scale})` }) }}
      >
        <main ref={panelRef} className="panel">
          {tab === "goals" && <GoalsPage {...pageProps} habits={habits} started={started} />}
          {tab === "calendar" && (
            <CalendarPage {...pageProps} filter={filter} setFilter={setFilter} sel={sel} view={view} dayNotes={dayNotes} />
          )}
          {tab === "schedule" && <SchedulePage {...pageProps} filter={filter} setFilter={setFilter} sel={sel} />}
          {tab === "habits" && <HabitsPage habits={habits} now={now} act={act} />}
          {tab === "profile" && (
            <ProfilePage
              data={data}
              now={now}
              setProfile={setProfile}
              setCats={setCats}
              setEvents={setEvents}
              setFilter={setFilter}
              act={act}
            />
          )}
        </main>
        <div className="panel-fade" />

        <nav className="nav-pill" aria-label="Main">
          {NAV.map((n) => (
            <button
              key={n.id}
              className={tab === n.id ? "active" : ""}
              onClick={() => act.go(n.id)}
              title={n.label}
              aria-label={n.label}
              aria-current={tab === n.id ? "page" : undefined}
            >
              <Icon name={n.icon} size={20} width={1.5} />
            </button>
          ))}
        </nav>

        <div className="bottom-bar">
          <button
            className="bar-btn"
            onClick={() => act.go(tab === "goals" ? "calendar" : "goals")}
            aria-label={tab === "goals" ? "Open calendar" : "Back to goals"}
          >
            <Icon name={tab === "goals" ? "calendar" : "left"} size={21} />
          </button>
          {bar.center ? (
            <button className="bar-label" onClick={bar.center}>{bar.label}</button>
          ) : (
            <span className="bar-label">{bar.label}</span>
          )}
          <button className="bar-btn accent" onClick={bar.right} aria-label={tab === "habits" ? "New habit" : tab === "profile" ? "Monthly wrapped" : "New activity"}>
            <Icon name="plus" size={22} />
          </button>
        </div>

        {sheet?.type === "event" && (
          <EventSheet draft={sheet.draft} cats={cats} onSave={act.saveEvent} onDelete={act.deleteEvent} onClose={() => setSheet(null)} />
        )}
        {detailEvent && <DetailSheet event={detailEvent} cat={cat(detailEvent.cat)} act={act} onClose={() => setSheet(null)} />}
        {sheet?.type === "habit" && (
          <HabitSheet habit={editingHabit} onSave={act.saveHabit} onDelete={act.deleteHabit} onClose={() => setSheet(null)} />
        )}
        {sheet?.type === "wrapped" && <WrappedSheet wrap={monthWrap(data, now)} onClose={() => setSheet(null)} />}
        {toast && <Toast key={toast.id} {...toast} onDismiss={dismissToast} />}
      </div>
    </div>
  );
}
