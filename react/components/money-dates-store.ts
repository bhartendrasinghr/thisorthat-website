"use client";

import { useCallback, useEffect, useState } from "react";
import { type Choices, DEFAULT_WHO, GROUPS, todayInIndia } from "@/lib/money-dates";

const KEY = "tot-money-dates";
export type Saved = Choices & { done: string[]; seen: string; view: "month" | "list" };
const EMPTY: Saved = { who: DEFAULT_WHO, own: [], arn: "", sgb: [], done: [], seen: "", view: "month" };
export const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
const texts = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** Reads what this browser saved. Anything odd is dropped, so an old or broken copy never breaks the page. */
export function load(): Saved {
  try {
    const s = (JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {}) as Partial<Saved>;
    const keys = GROUPS.map((g) => g.key);
    return {
      who: Array.isArray(s.who) ? s.who.filter((w) => keys.includes(w)) : DEFAULT_WHO,
      own: Array.isArray(s.own) ? s.own.filter((o) => o && typeof o.id === "string" && typeof o.title === "string" && isDate(o.date)) : [],
      arn: isDate(s.arn) ? s.arn : "",
      sgb: texts(s.sgb), done: texts(s.done), seen: isDate(s.seen) ? s.seen : "", view: s.view === "list" ? "list" : "month",
    };
  } catch { return EMPTY; }
}

/** The reader's choices and today's date in India. `today` is empty until the browser has loaded the page. */
export function useMoneyDates() {
  const [today, setToday] = useState("");
  const [saved, setSaved] = useState<Saved>(EMPTY);
  const [before, setBefore] = useState("");
  const [canSave, setCanSave] = useState(true);
  useEffect(() => {
    const s = load();
    setSaved(s);
    setBefore(s.seen);
    setToday(todayInIndia());
    // A tab left open overnight should not keep yesterday's countdown.
    const wake = () => { if (!document.hidden) setToday(todayInIndia()); };
    document.addEventListener("visibilitychange", wake);
    return () => document.removeEventListener("visibilitychange", wake);
  }, []);
  useEffect(() => {
    if (!today) return;
    try { localStorage.setItem(KEY, JSON.stringify({ ...saved, seen: today })); } catch { setCanSave(false); }
  }, [saved, today]);
  const set = useCallback((p: Partial<Saved>) => setSaved((s) => ({ ...s, ...p })), []);
  return { today, saved, before, canSave, set };
}
