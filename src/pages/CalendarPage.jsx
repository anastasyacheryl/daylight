import React, { useMemo } from "react";
import Icon from "../components/Icon.jsx";
import { CatBadge, CategoryChips, CheckButton, clickable, stop } from "../components/ui.jsx";
import { DAYS, MONTHS, addDays, diffDays, iso, parse, relDay, shortDate } from "../lib/dates.js";
import { importantEvents } from "../lib/stats.js";

export default function CalendarPage({ evs, cats, cat, filter, setFilter, sel, view, dayNotes, now, act }) {
  const T = iso(now);
  const byDate = useMemo(() => {
    const map = {};
    evs.forEach((e) => { if (filter === "all" || e.cat === filter) (map[e.date] ??= []).push(e); });
    return map;
  }, [evs, filter]);

  // Month grid: whole weeks, Monday first.
  const first = new Date(view.y, view.m, 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const weeks = Math.ceil((offset + daysInMonth) / 7);
  const start = addDays(first, -offset);
  const cells = Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i));

  const selDate = parse(sel);
  const selEvs = byDate[sel] ?? [];

  const monthKey = `${view.y}-${String(view.m + 1).padStart(2, "0")}`;
  const monthEvs = evs.filter((e) => e.date.slice(0, 7) === monthKey);
  const monthDone = monthEvs.filter((e) => e.done).length;
  const monthPct = monthEvs.length ? Math.round((monthDone / monthEvs.length) * 100) : 0;
  const important = importantEvents(evs, T).slice(0, 6);

  return (
    <div className="page-flush">
      <div className="cal-head">
        <div className="row-between">
          <div>
            <h1 className="cal-year">{view.y}</h1>
            <div className="cal-month" aria-live="polite">{MONTHS[view.m]}</div>
          </div>
          <div className="row gap8">
            <button className="round-btn soft" onClick={() => act.shiftMonth(-1)} aria-label="Previous month"><Icon name="left" /></button>
            <button className="round-btn soft" onClick={() => act.shiftMonth(1)} aria-label="Next month"><Icon name="right" /></button>
          </div>
        </div>
        <div className="week-head" aria-hidden="true">
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i}>{d}</span>)}
        </div>
      </div>

      <div className="cal-grid-card">
        <div className="cal-grid">
          {cells.map((d) => {
            const s = iso(d);
            const inMonth = d.getMonth() === view.m;
            const isSel = s === sel;
            const isToday = s === T;
            const dayEvs = byDate[s] ?? [];
            const dots = [];
            const seen = new Set();
            for (const e of dayEvs) {
              if (dots.length === 3) break;
              if (!seen.has(e.cat)) { seen.add(e.cat); dots.push(cat(e.cat)); }
            }
            const ring = isSel ? "#111" : isToday ? "#F1F1EE" : "#fff";
            return (
              <button
                key={s}
                className="cal-cell"
                onClick={() => act.selectDate(s)}
                aria-pressed={isSel}
                aria-label={`${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}${dayEvs.length ? `, ${dayEvs.length} planned` : ""}`}
              >
                <span
                  className={`cal-cell-inner ${isSel ? "sel" : isToday ? "today" : ""} ${inMonth ? "" : "outside"}`}
                >
                  <span className="cal-num">{d.getDate()}</span>
                  <span className="cal-dots">
                    {dots.map((c, i) => (
                      <span key={i} style={{ background: c.color, borderColor: ring, marginLeft: i ? -5 : 0 }}>
                        <Icon name={c.icon} size={8} color="#fff" width={3} />
                      </span>
                    ))}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <CategoryChips cats={cats} filter={filter} setFilter={setFilter} />

      <div className="px16">
        <div className="agenda-head">
          <div>
            <div className="agenda-title">{DAYS[selDate.getDay()]}, {selDate.getDate()} {MONTHS[selDate.getMonth()]}</div>
            <div className="agenda-sub">
              {relDay(sel, T)} · {selEvs.length} {selEvs.length === 1 ? "activity" : "activities"}
            </div>
          </div>
          <button className="round-btn small" onClick={() => act.openNew()} aria-label="Add activity on this day"><Icon name="plus" /></button>
        </div>
        <div className="stack">
          {selEvs.map((e) => {
            const c = cat(e.cat);
            return (
              <div key={e.id} className="agenda-item" {...clickable(() => act.openDetail(e.id))}>
                <div className="agenda-time">{e.time}</div>
                <div className="flex1 minw0">
                  <div className={`row-title ${e.done ? "done" : ""}`}>{e.title}</div>
                  <div className="row-sub ellipsis">{e.desc || c.name}</div>
                </div>
                <CatBadge cat={c} />
                <CheckButton
                  done={e.done}
                  onClick={stop(() => act.toggleDone(e.id))}
                  label={`Mark "${e.title}" as ${e.done ? "not done" : "done"}`}
                />
              </div>
            );
          })}
          {!selEvs.length && <div className="empty">A quiet day. Tap + to plan something.</div>}
          <label className="note-card">
            <span className="note-label"><Icon name="note" size={14} />Note for this day</span>
            <textarea
              value={dayNotes[sel] || ""}
              onChange={(e) => act.setDayNote(sel, e.target.value)}
              placeholder="Write something to remember…"
              rows={2}
            />
          </label>
        </div>
      </div>

      <div className="px8">
        <div className="sky">
          <div className="sky-sun" />
          <div className="sky-hill one" />
          <div className="sky-hill two" />
          <div className="sky-content">
            <div className="sky-label">{MONTHS[view.m]} so far</div>
            <div className="sky-pct">{monthPct}%</div>
            <div className="sky-sub">{monthDone} of {monthEvs.length} activities complete</div>
          </div>
          <button className="glass-btn" onClick={act.openWrapped}>Monthly wrapped</button>
        </div>
      </div>

      {important.length > 0 && (
        <div className="px16">
          <div className="section-label tight">Important dates</div>
          <div className="hscroll">
            {important.map((e) => {
              const c = cat(e.cat);
              const n = diffDays(T, e.date);
              return (
                <button key={e.id} className="date-card-wide" onClick={() => act.openDetail(e.id)}>
                  <CatBadge cat={c} size={24} />
                  <div className="dcw-days">{n} {n === 1 ? "day" : "days"}</div>
                  <div className="dcw-title ellipsis">{e.title}</div>
                  <div className="dcw-date">{shortDate(e.date)}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
