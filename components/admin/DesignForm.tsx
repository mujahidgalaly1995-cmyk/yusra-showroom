"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Check, ExternalLink } from "@/components/site/Icons";
import type { Category, Design, DesignImage } from "@/lib/types";
import ImageUploader from "./ImageUploader";
import { showSaveToast } from "./ToastHost";

type Props = {
  categories: Category[];
  design?: Design;
};

export default function DesignForm({ categories, design }: Props) {
  const router = useRouter();
  const editing = Boolean(design);

  const [title, setTitle] = useState(design?.title || "");
  const [slug, setSlug] = useState(design?.slug || "");
  const [categoryId, setCategoryId] = useState(
    design?.categoryId || categories[0]?.id || "",
  );
  const [summary, setSummary] = useState(design?.summary || "");
  const [description, setDescription] = useState(design?.description || "");
  const [images, setImages] = useState<DesignImage[]>(design?.images || []);
  const [cover, setCover] = useState(design?.cover || "");
  const [year, setYear] = useState(design?.year || "");
  const [location, setLocation] = useState(design?.location || "");
  const [area, setArea] = useState(design?.area || "");
  const [client, setClient] = useState(design?.client || "");
  const [services, setServices] = useState(design?.services.join("، ") || "");
  const [featured, setFeatured] = useState(design?.featured || false);
  const [status, setStatus] = useState<"published" | "draft">(
    design?.status || "published",
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (title.trim().length < 2) return setError("ناونیشانی دیزاین بنووسە.");
    if (!categoryId) return setError("پۆلێک هەڵبژێرە.");
    if (summary.trim().length < 5) return setError("کورتەی دیزاین بنووسە.");
    if (images.length === 0) return setError("لانیکەم یەک وێنە زیاد بکە.");

    setBusy(true);
    try {
      const response = await fetch(
        editing ? `/api/admin/designs/${design!.id}` : "/api/admin/designs",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            slug,
            categoryId,
            summary,
            description,
            cover: cover || images[0].url,
            images,
            year,
            location,
            area,
            client,
            services: services
              .split(/[،,]/)
              .map((item) => item.trim())
              .filter(Boolean),
            featured,
            status,
          }),
        },
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "پاشەکەوتکردن سەرکەوتوو نەبوو.");
        setBusy(false);
        return;
      }
      showSaveToast(
        editing ? "دیزاینەکە بە سەرکەوتوویی نوێکرایەوە." : "دیزاینەکە بە سەرکەوتوویی زیادکرا.",
      );
      router.push("/admin/designs");
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو. تکایە دووبارە هەوڵ بدە.");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="admin-head">
        <div>
          <Link
            href="/admin/designs"
            className="btn btn--ghost btn--sm"
            style={{ marginBottom: 10 }}
          >
            <ArrowLeft size={15} />
            گەڕانەوە
          </Link>
          <h1>{editing ? "دەستکاریکردنی دیزاین" : "دیزاینێکی نوێ"}</h1>
          <p>
            {editing
              ? "زانیاری و وێنەکانی دیزاینەکە بنوێژەوە، پاشان پاشەکەوتی بکە."
              : "زانیاری دیزاینەکە بنووسە و وێنەکان زیاد بکە."}
          </p>
        </div>
        {editing && design?.status === "published" && (
          <div className="admin-head__actions">
            <Link
              href={`/designs/${design.slug}`}
              target="_blank"
              className="btn btn--ghost btn--sm"
            >
              <ExternalLink size={15} />
              بینین لە ماڵپەڕ
            </Link>
          </div>
        )}
      </div>

      {error && (
        <div className="notice notice--error" role="alert" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      <div className="admin-form-card">
        <h2>زانیارییەکی سەرەکی</h2>
        <p className="sub">ئەم زانیاریانە لە لیست و لاپەڕەی دیزاینەکەدا دەردەکەون.</p>
        <div className="form-grid-2">
          <div className="field full">
            <label className="field-label" htmlFor="title">
              ناونیشان <span aria-hidden="true">*</span>
            </label>
            <input
              id="title"
              className="input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="بۆ نموونە: هۆڵی نوێر"
              maxLength={140}
              required
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="slug">
              بەستەری لاپەڕە (ئارەزوومەندانە)
            </label>
            <input
              id="slug"
              className="input"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="holli-noer"
              dir="ltr"
              maxLength={120}
            />
            <p className="field-hint">بەتاڵی بهێڵە تا خۆکار لە ناونیشان دروست بکرێت.</p>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="category">
              پۆل <span aria-hidden="true">*</span>
            </label>
            <select
              id="category"
              className="select"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              required
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field full">
            <label className="field-label" htmlFor="summary">
              کورتە <span aria-hidden="true">*</span>
            </label>
            <textarea
              id="summary"
              className="textarea"
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              placeholder="دوو ڕستە کورتە کە لەژێر دیزاینەکە دەردەکەوێت."
              rows={3}
              maxLength={300}
              required
            />
            <p className="field-hint" dir="ltr" style={{ textAlign: "right" }}>
              {summary.length} / 300
            </p>
          </div>
          <div className="field full">
            <label className="field-label" htmlFor="description">
              باسی تەواو
            </label>
            <textarea
              id="description"
              className="textarea"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="باسی دیزاین، بیرۆکە، کەرەستە و ئەنجام…"
              rows={6}
              maxLength={8000}
            />
          </div>
        </div>
      </div>

      <div className="admin-form-card">
        <h2>وردەکاری</h2>
        <p className="sub">ژمارە و زانیاری زیادە کە لە لاپەڕەی دیزاین پیشان دەدرێن.</p>
        <div className="form-grid-2">
          <div className="field">
            <label className="field-label" htmlFor="year">
              ساڵ
            </label>
            <input
              id="year"
              className="input"
              value={year}
              onChange={(event) => setYear(event.target.value)}
              placeholder="٢٠٢٥"
              maxLength={20}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="location">
              شوێن
            </label>
            <input
              id="location"
              className="input"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="هەولێر"
              maxLength={120}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="area">
              ڕووبەر
            </label>
            <input
              id="area"
              className="input"
              value={area}
              onChange={(event) => setArea(event.target.value)}
              placeholder="١٨٠ م²"
              maxLength={60}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="client">
              کڕیار
            </label>
            <input
              id="client"
              className="input"
              value={client}
              onChange={(event) => setClient(event.target.value)}
              placeholder="ناوی کڕیار"
              maxLength={120}
            />
          </div>
          <div className="field full">
            <label className="field-label" htmlFor="services">
              خزمەتگوزارییەکان
            </label>
            <input
              id="services"
              className="input"
              value={services}
              onChange={(event) => setServices(event.target.value)}
              placeholder="دیزاین، جێبەجێکردن، ڕووناکی"
            />
            <p className="field-hint">بە کۆما (،) جیایان بکەرەوە.</p>
          </div>
        </div>
        <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
          <label className="switch-row" htmlFor="featured">
            <span>
              <strong>دیزاینی تایبەت</strong>
              <span>لە سەرەتای ماڵپەڕ و بەشی تایبەت پیشان دەدرێت.</span>
            </span>
            <span className="switch">
              <input
                id="featured"
                type="checkbox"
                checked={featured}
                onChange={(event) => setFeatured(event.target.checked)}
              />
              <span className="switch__track" />
            </span>
          </label>
          <label className="switch-row" htmlFor="published">
            <span>
              <strong>بڵاوکراوە</strong>
              <span>ئەگەر ناچالاک بێت، دیزاینەکە تەنها لە پانێل دەبینرێت.</span>
            </span>
            <span className="switch">
              <input
                id="published"
                type="checkbox"
                checked={status === "published"}
                onChange={(event) =>
                  setStatus(event.target.checked ? "published" : "draft")
                }
              />
              <span className="switch__track" />
            </span>
          </label>
        </div>
      </div>

      <div className="admin-form-card">
        <h2>وێنەکان</h2>
        <p className="sub">
          یەکەم وێنە بەرگ دەبێت؛ دەتوانیت بە ئەستێرە هەر وێنەیەک بکەیتە بەرگ.
        </p>
        <ImageUploader
          images={images}
          cover={cover}
          onChange={setImages}
          onCoverChange={setCover}
        />
      </div>

      <div className="form-actions form-actions--split">
        <Link href="/admin/designs" className="btn btn--ghost">
          پاشگەزبوونەوە
        </Link>
        <button type="submit" className="btn btn--green" disabled={busy}>
          <Check size={17} />
          {busy ? "پاشەکەوت دەکرێت…" : "پاشەکەوتکردن"}
        </button>
      </div>
    </form>
  );
}
