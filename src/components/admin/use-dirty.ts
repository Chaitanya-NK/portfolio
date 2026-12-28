"use client";
import { useEffect, useState, type RefObject } from "react";

const snap = (form: HTMLFormElement) =>
  JSON.stringify([...new FormData(form).entries()].map(([k, v]) => [k, v instanceof File ? `${v.name}:${v.size}` : v]));

/**
 * True once any field of the form differs from how it looked when it opened (or when `resetKey` last changed, for
 * example after a successful save). It compares the submitted values, so editors that only write hidden inputs count too.
 */
export function useDirty(ref: RefObject<HTMLFormElement | null>, resetKey?: unknown) {
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    let base = "";
    const start = window.setTimeout(() => { base = snap(form); setDirty(false); }, 50);
    const check = () => { if (base) setDirty(snap(form) !== base); };
    const events = ["input", "change", "click", "keyup"] as const;
    events.forEach((e) => form.addEventListener(e, check));
    const poll = window.setInterval(check, 700);
    return () => { window.clearTimeout(start); window.clearInterval(poll); events.forEach((e) => form.removeEventListener(e, check)); };
  }, [ref, resetKey]);
  return dirty;
}
