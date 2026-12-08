import React, { useState } from "react";
import Icon from "./Icon.jsx";
import { CatBadge, Sheet, SheetHead } from "./ui.jsx";
import { PALETTE, PERIODS, PRI, periodOf } from "../data.js";
import { shortDate } from "../lib/dates.js";

/** Add or edit an activity. */
export function EventSheet({ draft: initial, cats, onSave, onDelete, onClose }) {
  const [draft, setDraft] = useState(initial);
  const [err, setErr] = useState("");
  const editing = Boolean(initial.id);
  const set = (key) => (e) => { setErr(""); setDraft((d) => ({ ...d, [key]: e.target.value })); };
  const pick = (key, value) => { setErr(""); setDraft((d) => ({ ...d, [key]: value })); };

  function save(e) {
    e.preventDefault();
    if (!draft.title.trim()) return setErr("Give it a title first.");
    if (!draft.date || !draft.time) return setErr("Pick a date and time.");
    onSave({ ...draft, title: draft.title.trim(), desc: draft.desc.trim() });
  }

  return (
    <Sheet label={editing ? "Edit activity" : "New activity"} onClose={onClose}>
      <form onSubmit={save}>
        <SheetHead onClose={onClose}><span className="sheet-kicker">{editing ? "Edit activity" : "New activity"}</span></SheetHead>
        <input className="title-input" value={draft.title} onChange={set("title")} placeholder="Title" aria-label="Title" maxLength={120} />
        <input className="desc-input" value={draft.desc} onChange={set("desc")} placeholder="Short description" aria-label="Short description" maxLength={160} />
        <div className="field-grid">
          <label className="field"><span>Date</span><input type="date" value={draft.date} onChange={set("date")} /></label>
          <label className="field"><span>Time</span><input type="time" value={draft.time} onChange={set("time")} /></label>
        </div>

        <div className="field-label" id="cat-label">Category</div>
        <div className="chip-wrap" role="radiogroup" aria-labelledby="cat-label">
          {cats.map((c) => {
            const on = draft.cat === c.id;
            return (
              <button type="button" key={c.id} className={`chip ${on ? "on" : ""}`} role="radio" aria-checked={on} onClick={() => pick("cat", c.id)}>
                <span className="chip-dot" style={{ background: on ? "#fff" : c.color }} />{c.name}
              </button>
            );
          })}
        </div>

        <div className="field-label" id="pri-label">Priority</div>
        <div className="segmented" role="radiogroup" aria-labelledby="pri-label">
          {Object.entries(PRI).map(([key, p]) => (
            <button type="button" key={key} className={draft.priority === key ? "on" : ""} role="radio" aria-checked={draft.priority === key} onClick={() => pick("priority", key)}>
              <i style={{ background: p.color }} />{p.label}
            </button>
          ))}
        </div>

        <div className="field-label">Note</div>
        <textarea className="soft-textarea" value={draft.note} onChange={set("note")} rows={3} placeholder="Anything to remember…" aria-label="Note" />
        {err && <div className="form-err" role="alert">{err}</div>}

        <div className="sheet-actions">
          {editing && (
            <button type="button" className="danger-round" onClick={() => onDelete(draft.id)} aria-label="Delete activity"><Icon name="trash" size={19} /></button>
          )}
          <button type="submit" className="primary-btn">{editing ? "Save changes" : `Add to ${shortDate(draft.date || initial.date)}`}</button>
        </div>
      </form>
    </Sheet>
  );
}

/** Read-only view of an activity, with quick actions. */
export function DetailSheet({ event: e, cat, act, onClose }) {
  const pri = PRI[e.priority] || PRI.med;
  const current = periodOf(e.time);
  return (
    <Sheet label={e.title} onClose={onClose}>
      <SheetHead onClose={onClose}>
        <span className="row gap8 detail-cat"><CatBadge cat={cat} size={24} />{cat.name}</span>
      </SheetHead>
      <div className={`detail-title ${e.done ? "done" : ""}`}>{e.title}</div>
      {e.desc && <div className="detail-desc">{e.desc}</div>}
      <div className="info-tiles">
        <div className="info-tile"><span>Date</span><b>{shortDate(e.date)}</b></div>
        <div className="info-tile"><span>Time</span><b>{e.time}</b></div>
        <div className="info-tile"><span>Priority</span><b><i style={{ background: pri.color }} />{pri.label}</b></div>
      </div>

      <div className="field-label">Move to</div>
      <div className="move-grid">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            className={current === p.id ? "on" : ""}
            aria-pressed={current === p.id}
            onClick={() => current !== p.id && act.patchEvent(e.id, { time: p.def })}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="field-label">Note</div>
      <textarea
        className="soft-textarea"
        value={e.note}
        onChange={(ev) => act.patchEvent(e.id, { note: ev.target.value })}
        rows={3}
        placeholder="Attach a note to this activity…"
        aria-label="Note"
      />

      <div className="sheet-actions">
        <button className="danger-round" onClick={() => act.deleteEvent(e.id)} aria-label="Delete activity"><Icon name="trash" size={19} /></button>
        <button className="soft-round" onClick={() => act.openEdit(e.id)} aria-label="Edit activity"><Icon name="pencil" size={18} /></button>
        <button className={`primary-btn ${e.done ? "soft" : ""}`} onClick={() => act.toggleDone(e.id)}>
          {e.done ? "Mark as not done" : "Mark as done"}
        </button>
      </div>
    </Sheet>
  );
}

/** Add or edit a habit. */
export function HabitSheet({ habit, onSave, onDelete, onClose }) {
  const [name, setName] = useState(habit?.name ?? "");
  const [color, setColor] = useState(habit?.color ?? PALETTE[0]);
  const [err, setErr] = useState(false);

  function save(e) {
    e.preventDefault();
    if (!name.trim()) return setErr(true);
    onSave({ name: name.trim(), color });
  }

  return (
    <Sheet label={habit ? "Edit habit" : "New habit"} onClose={onClose}>
      <form onSubmit={save}>
        <SheetHead onClose={onClose}><span className="sheet-kicker">{habit ? "Edit habit" : "New habit"}</span></SheetHead>
        <input
          className="title-input habit"
          value={name}
          onChange={(e) => { setErr(false); setName(e.target.value); }}
          placeholder="e.g. Stretch for 10 minutes"
          aria-label="Habit name"
          maxLength={60}
        />
        <div className="field-label" id="colour-label">Colour</div>
        <div className="color-row" role="radiogroup" aria-labelledby="colour-label">
          {PALETTE.map((c) => (
            <button
              type="button"
              key={c}
              className={`color-dot ${color === c ? "on" : ""}`}
              style={{ background: c }}
              role="radio"
              aria-checked={color === c}
              aria-label={`Colour ${c}`}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
        {err && <div className="form-err" role="alert">Give your habit a name.</div>}
        <div className="sheet-actions roomy">
          {habit && (
            <button type="button" className="danger-round" onClick={() => onDelete(habit.id)} aria-label="Delete habit"><Icon name="trash" size={19} /></button>
          )}
          <button type="submit" className="primary-btn">Save habit</button>
        </div>
      </form>
    </Sheet>
  );
}

export function WrappedSheet({ wrap, onClose }) {
  return (
    <Sheet label={`${wrap.month}, wrapped`} onClose={onClose}>
      <div className="wrapped-hero">
        <span className="wrapped-glow" />
        <div className="wrapped-label">Monthly wrapped</div>
        <div className="wrapped-month">{wrap.month}</div>
      </div>
      <div className="grid-2 mt8">
        {wrap.tiles.map((t) => (
          <div key={t.l} className="wrap-tile"><b>{t.v}</b><span>{t.l}</span></div>
        ))}
      </div>
      <div className="field-label indent">Achievements</div>
      <div className="stack">
        {wrap.achievements.map((a) => (
          <div key={a} className="achievement">
            <span className="achievement-icon"><Icon name="sparkle" size={15} color="#C99A3A" width={1.8} /></span>{a}
          </div>
        ))}
      </div>
      <button className="primary-btn full" onClick={onClose}>Close</button>
    </Sheet>
  );
}
