"use client";

import { useState } from "react";
import { Check, Lock } from "@/components/site/Icons";
import { showSaveToast } from "./ToastHost";

export default function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (next.length < 8) return setError("وشەی نهێنی نوێ لانیکەم ٨ پیت بێت.");
    if (next !== confirm) return setError("وشەی نهێنی نوێ و دووپاتکردنەوە یەک ناگرنەوە.");
    setBusy(true);
    try {
      const response = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "گۆڕین سەرکەوتوو نەبوو.");
        return;
      }
      setCurrent("");
      setNext("");
      setConfirm("");
      showSaveToast("وشەی نهێنی گۆڕدرا. لە داهاتوو بەم وشەیە بچۆ ژوورەوە.");
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="admin-form-card" onSubmit={submit} noValidate>
      <h2>وشەی نهێنی</h2>
      <p className="sub">بۆ پاراستنی پانێل، وشەی نهێنی بەردەوام بگۆڕە.</p>
      {error && (
        <div className="notice notice--error" role="alert" style={{ marginBottom: 14 }}>
          {error}
        </div>
      )}
      <div className="form-grid-2">
        <div className="field full">
          <label className="field-label" htmlFor="currentPassword">
            وشەی نهێنی ئێستا
          </label>
          <input
            id="currentPassword"
            className="input"
            type="password"
            value={current}
            onChange={(event) => setCurrent(event.target.value)}
            autoComplete="current-password"
            required
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="newPassword">
            وشەی نهێنی نوێ
          </label>
          <input
            id="newPassword"
            className="input"
            type="password"
            value={next}
            onChange={(event) => setNext(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="confirmPassword">
            دووپاتکردنەوە
          </label>
          <input
            id="confirmPassword"
            className="input"
            type="password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </div>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn--dark" disabled={busy}>
          <Lock size={16} />
          {busy ? "دەگۆڕدرێت…" : "گۆڕینی وشەی نهێنی"}
        </button>
      </div>
      <p className="field-hint" style={{ marginTop: 10 }}>
        <Check size={13} style={{ verticalAlign: "-2px" }} /> دوای گۆڕین هەر
        چوونەژوورەوەیەکی نوێ بە وشەی نوێ دەبێت.
      </p>
    </form>
  );
}
