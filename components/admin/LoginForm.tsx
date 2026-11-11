"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Eye, EyeOff, Lock } from "@/components/site/Icons";

export default function LoginForm({ brandName }: { brandName: string }) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "چوونەژوورەوە سەرکەوتوو نەبوو.");
        setBusy(false);
        return;
      }
      window.location.replace("/admin");
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو. تکایە دووبارە هەوڵ بدە.");
      setBusy(false);
    }
  };

  return (
    <form className="login-form" onSubmit={submit}>
      {error && (
        <div className="notice notice--error" role="alert">
          {error}
        </div>
      )}
      <div className="field">
        <label className="field-label" htmlFor="password">
          وشەی نهێنی
        </label>
        <div className="input-icon">
          <Lock size={17} />
          <input
            id="password"
            className="input"
            type={show ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
            required
            autoFocus
          />
          <button
            type="button"
            className="input-icon__toggle"
            onClick={() => setShow((value) => !value)}
            aria-label={show ? "شاردنەوەی وشەی نهێنی" : "پیشاندانی وشەی نهێنی"}
          >
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </div>
      <button type="submit" className="btn btn--green btn--block" disabled={busy}>
        {busy ? "دەچێتە ژوورەوە…" : "چوونەژوورەوە"}
      </button>
      <div className="login-foot">
        <Link href="/">
          <ArrowLeft size={14} style={{ verticalAlign: "-2px" }} /> گەڕانەوە بۆ ماڵپەڕ
        </Link>
        <span>{brandName}</span>
      </div>
    </form>
  );
}
