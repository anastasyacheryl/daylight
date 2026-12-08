import React from "react";
import Icon from "../components/Icon.jsx";
import { CatBadge, CategoryChips, CheckButton, clickable, stop } from "../components/ui.jsx";
import { PERIODS, PRI, periodOf } from "../data.js";
import { DAYS, MONTHS, addDays, iso, parse, startOfWeek } from "../lib/dates.js";

export default function SchedulePage({ evs, cats, cat, filter, setFilter, sel, now, act }) {
  const T = iso(now);
  const selDate = parse(sel);
  const weekStart = startOfWeek(selDate);
  const countByDate = {};
  evs.forEach((e) => { countByDate[e.date] = (countByDate[e.date] || 0) + 1; });
  const selEvs = evs.filter((e) => e.date === sel && (filter === "all" || e.cat === filter));

  return (
    <div className="page-flush schedule">
      <header className="page-head sch-head">
        <div>
          <h1 className="page-title xl">{DAYS[selDate.getDay()]}</h1>
          <p className="page-sub">{MONTHS[selDate.getMonth()]} {selDate.getDate()}</p>
        </div>
        <div className="row gap8">
          {sel !== T && <button className="pill-btn white" onClick={() => act.selectDate(T)}>Today</button>}
          <button className="round-btn" onClick={() => act.openNew()} aria-label="Add activity"><Icon name="plus" /></button>
        </div>
      </header>

      <div className="week-strip">
        <button className="week-arrow" onClick={() => act.selectDate(iso(addDays(selDate, -7)))} aria-label="Previous week">
          <Icon name="left" size={16} />
        </button>
        <div className="week-days">
          {Array.from({ length: 7 }, (_, i) => {
            const d = addDays(weekStart, i);
            const s = iso(d);
            const on = s === sel;
            return (
              <button
                key={s}
                className={`week-day ${on ? "on" : s === T ? "today" : ""}`}
                onClick={() => act.selectDate(s)}
                aria-pressed={on}
                aria-label={`${DAYS[d.getDay()]} ${d.getDate()}${countByDate[s] ? `, ${countByDate[s]} planned` : ""}`}
              >
                <b>{"MTWTFSS"[i]}</b>
                <span>{d.getDate()}</span>
                <i style={{ background: countByDate[s] ? (on ? "#fff" : "#C9C9C4") : "transparent" }} />
              </button>
            );
          })}
        </div>
        <button className="week-arrow" onClick={() => act.selectDate(iso(addDays(selDate, 7)))} aria-label="Next week">
          <Icon name="right" size={16} />
        </button>
      </div>

      <CategoryChips cats={cats} filter={filter} setFilter={setFilter} small />

      {PERIODS.map((p) => {
        const items = selEvs.filter((e) => periodOf(e.time) === p.id);
        const done = items.filter((e) => e.done).length;
        return (
          <section key={p.id} className="period" style={{ background: p.bg }} aria-label={p.name}>
            <div className="period-head">
              <div className="baseline gap10">
                <span className="period-name">{p.name}</span>
                {items.length > 0 && <span className="period-count">{done}/{items.length}</span>}
              </div>
              <div className="row gap6">
                <Icon name={p.icon} size={20} color={p.iconColor} width={1.8} />
                <button className="mini-round" onClick={() => act.openNew({ date: sel, time: p.def })} aria-label={`Add to ${p.name.toLowerCase()}`}>
                  <Icon name="plus" size={16} />
                </button>
              </div>
            </div>
            <div className="stack mt16">
              {items.map((e) => <Slot key={e.id} e={e} cat={cat(e.cat)} act={act} />)}
              {!items.length && (
                <button className="free-slot" onClick={() => act.openNew({ date: sel, time: p.def })}>
                  Free time — add to {p.name.toLowerCase()}
                </button>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function Slot({ e, cat, act }) {
  const pri = PRI[e.priority] || PRI.med;
  const big = Boolean(e.note) || (e.priority === "high" && e.desc.length > 26);
  return (
    <div className="slot">
      <div className="slot-time">{e.time}</div>
      <div className={`slot-card ${big ? "big" : ""}`} {...clickable(() => act.openDetail(e.id))}>
        <div className="slot-top">
          <div className="minw0">
            <div className={`row-title ${e.done ? "done" : ""}`}>{e.title}</div>
            {e.desc && <div className="row-sub">{e.desc}</div>}
          </div>
          <CatBadge cat={cat} />
        </div>
        {big && <div className="slot-note">{e.note || e.desc}</div>}
        <div className="slot-foot">
          <span className="pri"><i style={{ background: pri.color }} />{pri.label} · {cat.name}</span>
          <CheckButton
            done={e.done}
            onClick={stop(() => act.toggleDone(e.id))}
            label={`Mark "${e.title}" as ${e.done ? "not done" : "done"}`}
          />
        </div>
      </div>
    </div>
  );
}
