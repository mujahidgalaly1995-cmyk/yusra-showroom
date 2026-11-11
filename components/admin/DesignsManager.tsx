"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Check,
  Close,
  Eye,
  Pencil,
  Plus,
  Search,
  Star,
  Trash,
} from "@/components/site/Icons";
import type { Category, Design } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { showSaveToast } from "./ToastHost";

type Props = {
  initialDesigns: Design[];
  categories: Category[];
};

export default function DesignsManager({ initialDesigns, categories }: Props) {
  const [designs, setDesigns] = useState(initialDesigns);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "published" | "draft">("all");
  const [categoryId, setCategoryId] = useState("all");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const categoryName = (id: string) =>
    categories.find((category) => category.id === id)?.name || "بێ پۆل";

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return designs.filter((design) => {
      if (status !== "all" && design.status !== status) return false;
      if (categoryId !== "all" && design.categoryId !== categoryId) return false;
      if (!term) return true;
      return (
        design.title.toLowerCase().includes(term) ||
        design.summary.toLowerCase().includes(term) ||
        design.location.toLowerCase().includes(term)
      );
    });
  }, [designs, query, status, categoryId]);

  const remove = async (id: string) => {
    setBusyId(id);
    setError("");
    try {
      const response = await fetch(`/api/admin/designs/${id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "سڕینەوە سەرکەوتوو نەبوو.");
        return;
      }
      setDesigns((items) => items.filter((item) => item.id !== id));
      setConfirmId(null);
      showSaveToast("دیزاینەکە سڕایەوە.");
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>دیزاینەکان</h1>
          <p>{designs.length} دیزاین — زیادکردن، دەستکاری و سڕینەوە.</p>
        </div>
        <div className="admin-head__actions">
          <Link href="/admin/designs/new" className="btn btn--green">
            <Plus size={17} />
            دیزاینی نوێ
          </Link>
        </div>
      </div>

      {error && (
        <div className="notice notice--error" role="alert" style={{ marginBottom: 14 }}>
          {error}
        </div>
      )}

      <div className="admin-panel">
        <div className="admin-filter">
          <div className="search-box">
            <Search size={16} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="گەڕان بە ناونیشان یان شوێن…"
              aria-label="گەڕان لە دیزاینەکان"
            />
          </div>
          <select
            className="select"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as "all" | "published" | "draft")
            }
            aria-label="فلتەری بڵاوکردنەوە"
            style={{ width: "auto" }}
          >
            <option value="all">هەموو</option>
            <option value="published">بڵاوکراوە</option>
            <option value="draft">نەبڵاوکراوە</option>
          </select>
          <select
            className="select"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            aria-label="فلتەری پۆل"
            style={{ width: "auto" }}
          >
            <option value="all">هەموو پۆلەکان</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <span style={{ fontSize: 12, color: "var(--muted-2)", marginInlineStart: "auto" }}>
            {filtered.length} ئەنجام
          </span>
        </div>

        <div className="table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>دیزاین</th>
                <th>پۆل</th>
                <th>دۆخ</th>
                <th>وێنە</th>
                <th>نوێکراوە</th>
                <th style={{ textAlign: "left" }}>کردارەکان</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((design) => (
                <tr key={design.id}>
                  <td>
                    <div className="table-design">
                      <div className="table-thumb">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={design.cover} alt="" />
                      </div>
                      <div>
                        <strong>
                          {design.title}
                          {design.featured && (
                            <Star
                              size={13}
                              style={{ color: "var(--green)", marginInlineStart: 5, verticalAlign: "-2px" }}
                              aria-label="تایبەت"
                            />
                          )}
                        </strong>
                        <span>/{design.slug}</span>
                      </div>
                    </div>
                  </td>
                  <td>{categoryName(design.categoryId)}</td>
                  <td>
                    {design.status === "published" ? (
                      <span className="badge badge--green">بڵاوکراوە</span>
                    ) : (
                      <span className="badge badge--gray">نەبڵاوکراوە</span>
                    )}
                  </td>
                  <td style={{ fontVariantNumeric: "tabular-nums" }}>
                    {design.images.length}
                  </td>
                  <td style={{ fontSize: 11.5, color: "var(--muted-2)" }}>
                    {formatDate(design.updatedAt)}
                  </td>
                  <td>
                    <div className="row-actions">
                      {confirmId === design.id ? (
                        <span className="confirm-inline">
                          <button
                            type="button"
                            className="btn btn--sm"
                            style={{ background: "var(--danger)", color: "#fff", borderColor: "var(--danger)" }}
                            onClick={() => remove(design.id)}
                            disabled={busyId === design.id}
                          >
                            <Check size={13} />
                            {busyId === design.id ? "دەسڕێت…" : "دڵنیام"}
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
                        <>
                          {design.status === "published" && (
                            <Link
                              href={`/designs/${design.slug}`}
                              target="_blank"
                              className="icon-btn"
                              aria-label={`بینینی ${design.title}`}
                              title="بینین"
                            >
                              <Eye size={16} />
                            </Link>
                          )}
                          <Link
                            href={`/admin/designs/${design.id}/edit`}
                            className="icon-btn"
                            aria-label={`دەستکاری ${design.title}`}
                            title="دەستکاری"
                          >
                            <Pencil size={16} />
                          </Link>
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`سڕینەوەی ${design.title}`}
                            title="سڕینەوە"
                            onClick={() => setConfirmId(design.id)}
                          >
                            <Trash size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="empty-state" style={{ padding: "40px 20px" }}>
            <h3>هیچ دیزاینێک نەدۆزرایەوە</h3>
            <p>فلتەرەکان بگۆڕە یان دیزاینێکی نوێ زیاد بکە.</p>
            <Link href="/admin/designs/new" className="btn btn--green btn--sm">
              <Plus size={15} />
              دیزاینی نوێ
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
