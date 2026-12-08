import React from "react";
import Icon from "../components/Icon.jsx";
import { Ring, clickable, stop } from "../components/ui.jsx";
import { DAYS, MONTHS, addDays, iso, startOfWeek } from "../lib/dates.js";
import { bestStreak, habitConsistency, habitStreak, monthPct } from "../lib/stats.js";

export default function HabitsPage({ habits, now, act }) {
  const T = iso(now);
  const doneToday = habits.filter((h) => h.log[T]).length;
  const pct = habits.length ? (doneToday / habits.length) * 100 : 0;
  const week = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(now), i));

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">Habits</h1>
          <p className="page-sub">Small things, every day</p>
        </div>
      </header>

      <div className="hab-summary">
        <Ring size={128} thickness={9} pct={pct} color="#111">
          <span className="ring-num big">{doneToday}/{habits.length}</span>
          <span className="ring-cap big">today</span>
        </Ring>
        <div className="col gap18">
          <div>
            <div className="stat-num">{bestStreak(habits, now)}<small> days</small></div>
            <div className="stat-cap">best current streak</div>
          </div>
          <div>
            <div className="stat-num">{habitConsistency(habits, now)}<small>%</small></div>
            <div className="stat-cap">{MONTHS[now.getMonth()]} consistency</div>
          </div>
        </div>
      </div>

      {habits.length > 0 && (
        <>
          <div className="section-label">This week</div>
          <div className="hab-week">
            <div className="hab-grid head" aria-hidden="true">
              <span />
              {week.map((d, i) => <span key={i} className={iso(d) === T ? "is-today" : ""}>{"MTWTFSS"[i]}</span>)}
            </div>
            {habits.map((h) => (
              <div key={h.id} className="hab-grid">
                <span className="hab-name ellipsis">{h.name}</span>
                {week.map((d) => {
                  const s = iso(d);
                  const on = Boolean(h.log[s]);
                  const future = s > T;
                  return (
                    <button
                      key={s}
                      className={`hab-dot ${s === T ? "today" : ""}`}
                      style={on ? { background: h.color, borderColor: h.color } : undefined}
                      disabled={future}
                      onClick={() => act.toggleHabit(h.id, s)}
                      aria-pressed={on}
                      aria-label={`${h.name}, ${DAYS[d.getDay()]}${future ? " (upcoming)" : ""}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </>
      )}

      <div className="section-label">Daily habits</div>
      <div className="stack">
        {habits.map((h) => {
          const on = Boolean(h.log[T]);
          const pctMonth = monthPct(h, now);
          return (
            <div key={h.id} className="habit" {...clickable(() => act.openHabit(h.id))} aria-label={`Edit habit "${h.name}"`}>
              <div className="flex1 minw0">
                <div className="habit-name">{h.name}</div>
                <div className="habit-meta">
                  <span className="row gap4"><Icon name="flame" size={13} color="#E08A3C" width={2} />{habitStreak(h, now)}-day streak</span>
                  <span className="dot-sep small" />
                  <span>{pctMonth}% this month</span>
                </div>
                <div className="habit-bar"><i style={{ width: `${pctMonth}%`, background: h.color }} /></div>
              </div>
              <button
                className="habit-check"
                style={on ? { background: h.color, borderColor: h.color } : undefined}
                onClick={stop(() => act.toggleHabit(h.id, T))}
                aria-pressed={on}
                aria-label={`${on ? "Untick" : "Tick"} "${h.name}" for today`}
              >
                {on && <Icon name="check" size={20} color="#fff" width={2.4} />}
              </button>
            </div>
          );
        })}
        <button className="dashed-btn" onClick={() => act.openHabit(null)}><Icon name="plus" size={16} />New habit</button>
      </div>
    </div>
  );
}
