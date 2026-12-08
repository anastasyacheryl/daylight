import React, { useRef, useState } from "react";
import Icon from "../components/Icon.jsx";
import { CheckButton } from "../components/ui.jsx";
import { NOTIFICATIONS, PALETTE, THEMES, isBuiltInCat } from "../data.js";
import { iso } from "../lib/dates.js";
import { newId } from "../lib/hooks.js";
import { monthWrap } from "../lib/stats.js";

export default function ProfilePage({ data, now, setProfile, setCats, setEvents, setFilter, act }) {
  const { events, habits, cats, profile } = data;
  const [goalText, setGoalText] = useState("");
  const fileRef = useRef(null);
  const wrap = monthWrap(data, now);
  const monthKey = iso(now).slice(0, 7);
  const initials = profile.name.trim().split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  const setGoals = (fn) => setProfile((p) => ({ ...p, goals: fn(p.goals) }));
  function addGoal() {
    const text = goalText.trim();
    if (!text) return;
    setGoals((g) => [...g, { id: newId("g"), text, done: false }]);
    setGoalText("");
  }

  const updateCat = (id, patch) => setCats((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  function deleteCat(id) {
    setCats((cs) => cs.filter((c) => c.id !== id));
    setEvents((es) => es.map((e) => (e.cat === id ? { ...e, cat: "personal" } : e)));
    setFilter((f) => (f === id ? "all" : f));
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">Profile</h1>
          <p className="page-sub">Make Daylight yours</p>
        </div>
      </header>

      <div className="profile-card">
        <div className="initials">{initials || <Icon name="user" size={26} />}</div>
        <div className="flex1 minw0">
          <input
            className="name-input"
            value={profile.name}
            onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value.slice(0, 60) }))}
            placeholder="Your name"
            aria-label="Your name"
          />
          <div className="caption">{events.filter((e) => e.done).length} done · {habits.length} habits</div>
        </div>
      </div>

      <button className="wrapped-card" onClick={act.openWrapped}>
        <span className="wrapped-glow" />
        <span className="wrapped-label">{wrap.month}, wrapped</span>
        <span className="wrapped-stats">
          <span><b>{wrap.done}</b><span>completed</span></span>
          <span><b>{wrap.habit}%</b><span>habits</span></span>
          <span><b>{wrap.streak}</b><span>day streak</span></span>
        </span>
      </button>

      <div className="section-label">Personal goals</div>
      <div className="list-card goals">
        {profile.goals.map((g) => (
          <div key={g.id} className="goal-row">
            <CheckButton
              size={26}
              iconSize={13}
              done={g.done}
              onClick={() => setGoals((gs) => gs.map((x) => (x.id === g.id ? { ...x, done: !x.done } : x)))}
              label={`Mark goal "${g.text}" as ${g.done ? "not reached" : "reached"}`}
            />
            <span className={`goal-text ${g.done ? "done" : ""}`}>{g.text}</span>
            <button className="x-btn" onClick={() => setGoals((gs) => gs.filter((x) => x.id !== g.id))} aria-label={`Remove goal "${g.text}"`}>
              <Icon name="x" size={16} />
            </button>
          </div>
        ))}
        <div className="goal-add">
          <input
            className="soft-input"
            value={goalText}
            onChange={(e) => setGoalText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addGoal()}
            placeholder="Add a goal…"
            aria-label="New goal"
          />
          <button className="dark-round" onClick={addGoal} aria-label="Add goal"><Icon name="plus" size={18} color="#fff" width={2} /></button>
        </div>
      </div>

      <div className="section-label">{wrap.month} reflection</div>
      <div className="reflection">
        <textarea
          value={profile.reflections[monthKey] || ""}
          onChange={(e) => setProfile((p) => ({ ...p, reflections: { ...p.reflections, [monthKey]: e.target.value } }))}
          rows={4}
          placeholder="What felt good this month? What will you carry forward?"
          aria-label={`${wrap.month} reflection`}
        />
      </div>

      <div className="section-label">Categories</div>
      <div className="list-card">
        {cats.map((c) => (
          <div key={c.id} className="cat-row">
            <button
              className="cat-swatch"
              style={{ background: c.color }}
              onClick={() => updateCat(c.id, { color: PALETTE[(PALETTE.indexOf(c.color) + 1) % PALETTE.length] })}
              title="Change colour"
              aria-label={`Change colour of ${c.name}`}
            >
              <Icon name={c.icon} size={14} color="#fff" width={2.2} />
            </button>
            <input value={c.name} onChange={(e) => updateCat(c.id, { name: e.target.value })} aria-label="Category name" />
            <span className="caption">{events.filter((e) => e.cat === c.id).length}</span>
            {!isBuiltInCat(c.id) && (
              <button className="x-btn" onClick={() => deleteCat(c.id)} aria-label={`Delete category ${c.name}`}><Icon name="x" size={16} /></button>
            )}
          </div>
        ))}
        <button
          className="text-btn"
          onClick={() => setCats((cs) => [...cs, { id: newId("c"), name: "New category", color: PALETTE[cs.length % PALETTE.length], icon: "sparkle" }])}
        >
          <Icon name="plus" size={16} />Add category
        </button>
      </div>

      <div className="section-label">Theme</div>
      <div className="grid-3">
        {Object.entries(THEMES).map(([key, t]) => (
          <button
            key={key}
            className={`theme-btn ${profile.theme === key ? "on" : ""}`}
            onClick={() => setProfile((p) => ({ ...p, theme: key }))}
            aria-pressed={profile.theme === key}
          >
            <span className="theme-swatch" style={{ background: t.bg }} />
            {t.name}
          </button>
        ))}
      </div>

      <div className="section-label">Notifications</div>
      <div className="list-card">
        {NOTIFICATIONS.map((n) => {
          const on = Boolean(profile.notif[n.key]);
          return (
            <button
              key={n.key}
              className="switch-row"
              role="switch"
              aria-checked={on}
              onClick={() => setProfile((p) => ({ ...p, notif: { ...p.notif, [n.key]: !on } }))}
            >
              <span className="flex1">
                <span className="switch-label">{n.label}</span>
                <span className="row-sub">{n.sub}</span>
              </span>
              <span className={`switch ${on ? "on" : ""}`} />
            </button>
          );
        })}
      </div>

      <div className="section-label">Your data</div>
      <div className="list-card">
        <button className="switch-row" onClick={act.exportData}>
          <span className="flex1">
            <span className="switch-label">Export backup</span>
            <span className="row-sub">Save everything as a .json file</span>
          </span>
          <Icon name="download" size={18} />
        </button>
        <button className="switch-row" onClick={() => fileRef.current?.click()}>
          <span className="flex1">
            <span className="switch-label">Import backup</span>
            <span className="row-sub">Replace this device’s data with a backup</span>
          </span>
          <Icon name="upload" size={18} />
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) act.importData(file); }}
      />
      <p className="data-note">Daylight saves your plans in this browser only.</p>

      <button className="reset-btn" onClick={act.resetSample}>Reset sample data</button>
    </div>
  );
}
