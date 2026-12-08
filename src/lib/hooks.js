import { useEffect, useRef, useState } from "react";

/**
 * useState that is saved to localStorage. `normalize` checks what was stored
 * (return null to fall back), so corrupted or outdated data can't crash the app.
 */
export function usePersistentState(key, init, normalize) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw != null) {
        const loaded = normalize(JSON.parse(raw));
        if (loaded) return loaded;
      }
    } catch {
      // fall through to the initial value
    }
    return init();
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage is full or unavailable (e.g. private mode): keep working in memory.
    }
  }, [key, value]);
  return [value, setValue];
}

/** The current time, refreshed every 30 seconds and when the tab becomes visible again. */
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return now;
}

export function useViewport() {
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return size;
}

/** Calls the latest `handler` on Escape without re-subscribing every render. */
export function useEscape(handler) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && ref.current();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

export const newId = (prefix = "") =>
  prefix + (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`);
