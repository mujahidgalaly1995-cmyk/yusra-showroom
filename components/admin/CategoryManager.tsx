"use client";

import { useState } from "react";
import { Check, Close, Plus, Trash } from "@/components/site/Icons";
import type { Category } from "@/lib/types";
import { showSaveToast } from "./ToastHost";

type Props = {
  initialCategories: Category[];
  counts: Record<string, number>;
};

export default function CategoryManager({ initialCategories, counts }: Props) {
  const [categories, setCategories] = useState(initialCategories);
  const [drafts, setDrafts] = useState<Record<string, string>>(
    Object.fromEntries(initialCategories.map((item) => [item.id, item.name])),
  );
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const create = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("ناوی پۆل بنووسە.");
    setBusy(true);
    try {
      const response = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = (await response.json()) as { category?: Category; error?: string };
      if (!response.ok || !data.category) {
        setError(data.error || "زیادکردن سەرکەوتوو نەبوو.");
        return;
      }
      setCategories((items) => [...items, data.category!]);
      setDrafts((items) => ({ ...items, [data.category!.id]: data.category!.name }));
      setName("");
      showSaveToast("پۆلەکە زیادکرا.");
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو.");
    } finally {
      setBusy(false);
    }
  };

  const save = async (id: string) => {
    const value = (drafts[id] || "").trim();
    if (value.length < 2) return setError("ناوی پۆل زۆر کورتە.");
    setError("");
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: value }),
      });
      const data = (await response.json()) as { category?: Category; error?: string };
      if (!response.ok || !data.category) {
        setError(data.error || "نوێکردنەوە سەرکەوتوو نەبوو.");
        return;
      }
      setCategories((items) =>
        items.map((item) => (item.id === id ? data.category! : item)),
      );
      showSaveToast("پۆلەکە نوێکرایەوە.");
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    setError("");
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "سڕینەوە سەرکەوتوو نەبوو.");
        return;
      }
      setCategories((items) => items.filter((item) => item.id !== id));
      setConfirmId(null);
      showSaveToast("پۆلەکە سڕایەوە.");
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>پۆلەکان</h1>
          <p>پۆلەکان دیزاینەکان ڕێکدەخەن لە لیستی ماڵپەڕ.</p>
        </div>
      </div>

      {error && (
        <div className="notice notice--error" role="alert" style={{ marginBottom: 14 }}>
          {error}
        </div>
      )}

      <div className="admin-panel" style={{ marginBottom: 16 }}>
        <div className="admin-panel__head">
          <h2>زیادکردنی پۆل</h2>
        </div>
        <form onSubmit={create} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="ناوی پۆلی نوێ — بۆ نموونە: حەوشە"
            aria-label="ناوی پۆلی نوێ"
            style={{ flex: 1, minWidth: 220 }}
            maxLength={60}
          />
          <button type="submit" className="btn btn--green" disabled={busy}>
            <Plus size={16} />
            زیادکردن
          </button>
        </form>
      </div>

      <div className="admin-panel">
        <div className="admin-panel__head">
          <h2>پۆلەکان ({categories.length})</h2>
        </div>
        {categories.length === 0 && (
          <p style={{ color: "var(--muted)", fontSize: 13 }}>
            هێشتا هیچ پۆلێک نییە.
          </p>
        )}
        {categories.map((category) => (
          <div className="cat-admin-row" key={category.id}>
            <input
              className="input"
              value={drafts[category.id] ?? category.name}
              onChange={(event) =>
                setDrafts((items) => ({ ...items, [category.id]: event.target.value }))
              }
              aria-label={`ناوی پۆلی ${category.name}`}
              maxLength={60}
            />
            <span className="cat-admin-row__count">
              {counts[category.id] || 0} دیزاین
            </span>
            {confirmId === category.id ? (
              <span className="confirm-inline">
                <button
                  type="button"
                  className="btn btn--sm"
                  style={{ background: "var(--danger)", color: "#fff", borderColor: "var(--danger)" }}
                  onClick={() => remove(category.id)}
                  disabled={busy}
                >
                  <Check size={13} />
                  دڵنیام
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setConfirmId(null)}
                >
                  <Close size={13} />
                </button>
              </span>
            ) : (
              <span className="confirm-inline">
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => save(category.id)}
                  disabled={busy || drafts[category.id] === category.name}
                >
                  <Check size={13} />
                  پاشەکەوت
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`سڕینەوەی پۆلی ${category.name}`}
                  onClick={() => setConfirmId(category.id)}
                >
                  <Trash size={15} />
                </button>
              </span>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
