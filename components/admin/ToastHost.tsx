"use client";

import { useEffect, useState } from "react";
import { Check, Close } from "@/components/site/Icons";

const TOAST_EVENT = "mg:save-toast";

export function showSaveToast(text: string) {
  if (typeof window === "undefined" || !text) return;
  window.dispatchEvent(new CustomEvent<string>(TOAST_EVENT, { detail: text }));
}

export default function ToastHost() {
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null);

  useEffect(() => {
    let timer: number | undefined;

    const handler = (event: Event) => {
      const text = (event as CustomEvent<string>).detail;
      if (!text) return;
      setToast({ text, id: Date.now() });
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => setToast(null), 4200);
    };

    window.addEventListener(TOAST_EVENT, handler);
    return () => {
      window.removeEventListener(TOAST_EVENT, handler);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  if (!toast) return null;

  return (
    <div className="save-toast" role="status" aria-live="polite" key={toast.id}>
      <span className="save-toast__icon" aria-hidden="true">
        <Check size={15} />
      </span>
      <span className="save-toast__text">{toast.text}</span>
      <button
        type="button"
        className="save-toast__close"
        onClick={() => setToast(null)}
        aria-label="داخستنی پەیام"
      >
        <Close size={13} />
      </button>
    </div>
  );
}
