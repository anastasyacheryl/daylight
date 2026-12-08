import React, { useEffect } from "react";
import Icon from "./Icon.jsx";
import { useEscape } from "../lib/hooks.js";

/** Props that make a non-button element (a card) clickable by mouse and keyboard. */
export const clickable = (onClick) => ({
  role: "button",
  tabIndex: 0,
  onClick,
  onKeyDown: (e) => {
    if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onClick(e);
    }
  },
});

/** Wraps a handler so clicking a button inside a clickable card doesn't also open the card. */
export const stop = (fn) => (e) => {
  e.stopPropagation();
  fn(e);
};

export function CatBadge({ cat, size = 22, iconSize = 12 }) {
  return (
    <span className="cat-badge" style={{ width: size, height: size, background: cat.color }} title={cat.name}>
      <Icon name={cat.icon} size={iconSize} color="#fff" width={2.2} />
    </span>
  );
}

export function CheckButton({ done, onClick, label, size = 28, iconSize = 14 }) {
  return (
    <button
      type="button"
      className={`check ${done ? "on" : ""}`}
      style={{ width: size, height: size }}
      onClick={onClick}
      aria-pressed={done}
      aria-label={label}
    >
      {done && <Icon name="check" size={iconSize} color="#fff" width={2.6} />}
    </button>
  );
}

export function Ring({ size, thickness, pct, color, children }) {
  return (
    <div
      className="ring"
      style={{ width: size, height: size, background: `conic-gradient(${color} ${pct * 3.6}deg,#EFEFEB 0)` }}
    >
      <div className="ring-inner" style={{ width: size - thickness * 2, height: size - thickness * 2 }}>{children}</div>
    </div>
  );
}

export function CategoryChips({ cats, filter, setFilter, small = false }) {
  const all = [{ id: "all", name: "All", color: "#C9C9C4" }, ...cats];
  return (
    <div className={`chips ${small ? "small" : ""}`} role="group" aria-label="Filter by category">
      {all.map((c) => {
        const on = filter === c.id;
        return (
          <button key={c.id} className={`chip ${on ? "on" : ""}`} onClick={() => setFilter(c.id)} aria-pressed={on}>
            <span className="chip-dot" style={{ background: on && c.id === "all" ? "#fff" : c.color }} />
            {c.name}
          </button>
        );
      })}
    </div>
  );
}

/** Bottom sheet: closes on Escape or a tap on the backdrop. */
export function Sheet({ label, onClose, children }) {
  useEscape(onClose);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        {children}
      </div>
    </div>
  );
}

export function SheetHead({ children, onClose }) {
  return (
    <div className="sheet-head">
      {children}
      <button className="close-btn" onClick={onClose} aria-label="Close"><Icon name="x" size={16} /></button>
    </div>
  );
}

/** Short notice above the nav, with an optional Undo. */
export function Toast({ message, actionLabel, onAction, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 6000);
    return () => clearTimeout(timer);
  }, [onDismiss]);
  return (
    <div className="toast" role="status">
      <span>{message}</span>
      {onAction && <button onClick={() => { onAction(); onDismiss(); }}>{actionLabel}</button>}
    </div>
  );
}
