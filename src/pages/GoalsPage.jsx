import React from "react";
import Icon from "../components/Icon.jsx";
import { CatBadge, Ring, clickable, stop } from "../components/ui.jsx";
import { MONTHS, diffDays, hm, iso, pad, parse, relDay } from "../lib/dates.js";
import { bestStreak, heroEvent, importantEvents } from "../lib/stats.js";

const AVATAR_COLORS = ["#C9D8EE", "#EFE3C8", "#D5E6D5"];

export default function GoalsPage({ evs, habits, now, started, cat, act }) {
  const T = iso(now);
  const nowHM = hm(now);
  const todayEvs = evs.filter((e) => e.date === T);
  const hero = heroEvent(todayEvs, now);
  const recent = evs.filter((e) => e.done && e.date <= T).reverse().slice(0, 3);
  const doneToday = todayEvs.filter((e) => e.done).length;
  const habDone = habits.filter((h) => h.log[T]).length;
  const habPct = habits.length ? Math.round((habDone / habits.length) * 100) : 0;
  const important = importantEvents(evs, T);
  const countdown = important[0];
  const reminders = evs
    .filter((e) => !e.done && ((e.date === T && e.time >= nowHM) || diffDays(T, e.date) === 1) && e.priority !== "low")
    .slice(0, 3);
  const streak = bestStreak(habits, now);
  const wins = evs.filter((e) => e.done && e.date <= T && diffDays(e.date, T) <= 6).reverse().slice(0, 5);
  const alert = reminders.length > 0 || important.some((e) => diffDays(T, e.date) <= 2);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">Goals</h1>
          <p className="page-sub">For today</p>
        </div>
        <button className="date-card" onClick={() => act.go("calendar")} aria-label={`Open calendar${alert ? " — something needs your attention soon" : ""}`}>
          <span className="date-card-d">{pad(now.getDate())}</span>
          <span className="date-card-m">{MONTHS[now.getMonth()].slice(0, 3)}</span>
          {alert && <span className="date-card-alert" />}
        </button>
      </header>

      <div className="hero-wrap">
        {hero ? (
          <HeroCard hero={hero} cat={cat(hero.cat)} started={started === hero.id} nowHM={nowHM} T={T} act={act} />
        ) : (
          <div className="hero hero-empty">
            <div className="hero-meta">Nothing left today</div>
            <div className="hero-clear">All clear.</div>
            <button className="pill-btn" onClick={() => act.openNew({ date: T })}>Plan something</button>
          </div>
        )}
        <div className="hero-under" />
      </div>

      {recent.length >= 3 && (
        <>
          <div className="section-label">Recent</div>
          <div className="grid-2">
            <div className="recent-a" {...clickable(() => act.openDetail(recent[0].id))}>
              <div className="recent-orb" />
              <div className="recent-title">{recent[0].title}</div>
              <div className="recent-date">{relDay(recent[0].date, T)}</div>
              <button
                className="recent-check"
                onClick={stop(() => act.toggleDone(recent[0].id))}
                aria-label={`Mark "${recent[0].title}" as not done`}
              >
                <Icon name="check" size={18} color="#111" width={2} />
              </button>
            </div>
            <div className="recent-b" {...clickable(() => act.openDetail(recent[1].id))}>
              <span className="bookmark" />
              <div className="recent-title">{recent[1].title}</div>
              <div className="recent-desc">{recent[1].desc}</div>
              <div className="flex1" />
              <button className="pill-btn soft" onClick={stop(() => act.openDetail(recent[1].id))}>Review</button>
            </div>
          </div>
          <div className="recent-c" {...clickable(() => act.openDetail(recent[2].id))}>
            <div className="recent-c-title">{recent[2].title}</div>
            <div className="recent-c-desc">{recent[2].desc}</div>
          </div>
        </>
      )}

      <div className="section-label">Today’s progress</div>
      <div className="progress-card" {...clickable(act.goSchedule)}>
        <div className="flex1">
          <div className="baseline">
            <span className="big-num">{doneToday}</span>
            <span className="of-num">/ {todayEvs.length}</span>
          </div>
          <div className="caption">activities completed</div>
          <div className="segs">
            {todayEvs.map((e) => <span key={e.id} style={e.done ? { background: cat(e.cat).color } : undefined} />)}
          </div>
        </div>
        <Ring size={88} thickness={8} pct={habPct} color="#62A873">
          <span className="ring-num">{habPct}%</span>
          <span className="ring-cap">habits</span>
        </Ring>
      </div>

      <div className="grid-2 mt8">
        <div
          className="countdown"
          {...(countdown ? clickable(() => act.openDetail(countdown.id)) : {})}
        >
          <div className="tiny-label">Countdown</div>
          <div className="flex1" />
          {countdown ? (
            <>
              <div className="baseline">
                <span className="cd-num">{diffDays(T, countdown.date)}</span>
                <span className="cd-unit">{diffDays(T, countdown.date) === 1 ? "day" : "days"}</span>
              </div>
              <div className="cd-title">{countdown.title}</div>
            </>
          ) : (
            <>
              <div className="baseline"><span className="cd-num">—</span></div>
              <div className="cd-title">Nothing on the horizon</div>
            </>
          )}
        </div>
        <div className="reminders">
          <div className="tiny-label">Reminders</div>
          <div className="reminder-list">
            {reminders.map((e) => (
              <button key={e.id} className="reminder" onClick={() => act.openDetail(e.id)}>
                <span className="reminder-dot" style={{ background: cat(e.cat).color }} />
                <span className="minw0">
                  <span className="reminder-title ellipsis">{e.title}</span>
                  <span className="reminder-when">{relDay(e.date, T)} · {e.time}</span>
                </span>
              </button>
            ))}
            {!reminders.length && <div className="caption">Nothing pressing.</div>}
          </div>
        </div>
      </div>

      {important.length > 0 && (
        <>
          <div className="section-label">Upcoming deadlines</div>
          <div className="list-card">
            {important.slice(0, 4).map((e) => {
              const d = parse(e.date);
              const c = cat(e.cat);
              return (
                <button key={e.id} className="list-row" onClick={() => act.openDetail(e.id)}>
                  <span className="date-tile"><b>{d.getDate()}</b><span>{MONTHS[d.getMonth()].slice(0, 3)}</span></span>
                  <span className="flex1 minw0">
                    <span className="row-title ellipsis">{e.title}</span>
                    <span className="row-sub">{relDay(e.date, T)} · {c.name}</span>
                  </span>
                  <CatBadge cat={c} size={24} />
                </button>
              );
            })}
          </div>
        </>
      )}

      {(wins.length > 0 || streak >= 3) && (
        <>
          <div className="section-label">Little wins</div>
          <div className="wins">
            {streak >= 3 && (
              <span className="win streak">
                <span className="win-icon"><Icon name="flame" size={11} color="#E08A3C" width={2.4} /></span>
                {streak}-day habit streak
              </span>
            )}
            {wins.map((e) => (
              <span key={e.id} className="win">
                <span className="win-icon"><Icon name="check" size={11} color={cat(e.cat).color} width={3} /></span>
                {e.title}
              </span>
            ))}
          </div>
        </>
      )}

      <div className="section-label">Quick add</div>
      <div className="grid-3">
        <button className="quick" onClick={() => act.openNew({ date: T })}>
          <span className="quick-icon"><Icon name="calendar" size={19} /></span>Event
        </button>
        <button className="quick" onClick={() => { act.go("habits"); act.openHabit(null); }}>
          <span className="quick-icon"><Icon name="habit" size={19} /></span>Habit
        </button>
        <button className="quick" onClick={() => { act.selectDate(T); act.go("calendar"); }}>
          <span className="quick-icon"><Icon name="note" size={19} /></span>Day note
        </button>
      </div>
    </div>
  );
}

function HeroCard({ hero, cat, started, nowHM, T, act }) {
  const avatars = (hero.people || []).map((l, i) => ({ l, bg: AVATAR_COLORS[i % 3] }));
  const hint = started ? "In progress" : hero.time > nowHM ? `${relDay(hero.date, T)} · ${hero.time}` : "Now";

  function startOrFinish() {
    if (started) {
      act.toggleDone(hero.id);
      act.setStarted(null);
    } else {
      act.setStarted(hero.id);
    }
  }

  return (
    <div className="hero" {...clickable(() => act.openDetail(hero.id))}>
      <div className="hero-meta">
        <span>{hero.time}</span>
        <span className="dot-sep" />
        <span>{cat.name}</span>
      </div>
      <div className="hero-main">
        <div className="flex1 minw0">
          <div className="hero-title">{hero.title}</div>
          {hero.desc && <div className="hero-desc">{hero.desc}</div>}
        </div>
        {avatars.length > 0 && (
          <div className="avatars" aria-label={`${avatars.length + (hero.extra || 0)} people`}>
            {avatars.map((a, i) => <span key={i} style={{ background: a.bg }}>{a.l}</span>)}
            {hero.extra > 0 && <span className="more">+{hero.extra}</span>}
          </div>
        )}
      </div>
      <div className="hero-actions">
        <button className={`pill-btn ${started ? "dark" : ""}`} onClick={stop(startOrFinish)}>
          {started ? "Finish" : "Start"}
        </button>
        <span className="hint">{hint}</span>
      </div>
    </div>
  );
}
