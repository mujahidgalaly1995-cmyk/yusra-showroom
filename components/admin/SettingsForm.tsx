"use client";

import { useState } from "react";
import { Check, Plus, Trash } from "@/components/site/Icons";
import type { Branch, SiteSettings, Stat } from "@/lib/types";
import HeroImages from "./HeroImages";
import LogoUploader from "./LogoUploader";
import { showSaveToast } from "./ToastHost";

export default function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [values, setValues] = useState<SiteSettings>(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  const setPhone = (index: number, value: string) =>
    set(
      "phones",
      values.phones.map((phone, i) => (i === index ? value : phone)),
    );

  const setStat = (index: number, patch: Partial<Stat>) =>
    set(
      "stats",
      values.stats.map((stat, i) => (i === index ? { ...stat, ...patch } : stat)),
    );

  const setBranch = (index: number, patch: Partial<Branch>) =>
    set(
      "branches",
      values.branches.map((branch, i) =>
        i === index ? { ...branch, ...patch } : branch,
      ),
    );

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          content: undefined,
          translations: undefined,
          stats: values.stats.map(({ value, label }) => ({ value, label })),
          branches: values.branches.map((branch) => ({
            ...branch, nameAr: undefined, nameEn: undefined,
            addressAr: undefined, addressEn: undefined, hoursAr: undefined, hoursEn: undefined,
          })),
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "پاشەکەوتکردن سەرکەوتوو نەبوو.");
        return;
      }
      showSaveToast("ڕێکخستنەکان بە سەرکەوتوویی پاشەکەوتکران.");
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="admin-head">
        <div>
          <h1>ڕێکخستنی ماڵپەڕ</h1>
          <p>زانیاری کۆمپانیا، پەیوەندی، ئامارەکان و لقەکان.</p>
        </div>
        <div className="admin-head__actions">
          <button type="submit" className="btn btn--green" disabled={busy}>
            <Check size={17} />
            {busy ? "پاشەکەوت دەکرێت…" : "پاشەکەوتکردن"}
          </button>
        </div>
      </div>

      {error && (
        <div className="notice notice--error" role="alert" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      <div className="admin-form-card">
        <h2>ناسنامەی کۆمپانیا</h2>
        <p className="sub">ناوی براند و دەربارەی کۆمپانیا لە سەرەتا و لاپەڕەی «دەربارە» دەردەکەوێت.</p>
        <div className="field full" style={{ marginBottom: 16 }}>
          <span className="field-label">لۆگۆی براند</span>
          <LogoUploader
            value={values.logo}
            onChange={(url) => set("logo", url)}
          />
        </div>
        <div className="form-grid-2">
          <div className="field">
            <label className="field-label" htmlFor="brandName">
              ناوی براند (کوردی)
            </label>
            <input
              id="brandName"
              className="input"
              value={values.brandName}
              onChange={(event) => set("brandName", event.target.value)}
              maxLength={80}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="brandLatin">
              ناوی لاتینی
            </label>
            <input
              id="brandLatin"
              className="input"
              value={values.brandLatin}
              onChange={(event) => set("brandLatin", event.target.value)}
              maxLength={80}
              dir="ltr"
            />
          </div>
          <div className="field full">
            <label className="field-label" htmlFor="tagline">
              دروشم
            </label>
            <input
              id="tagline"
              className="input"
              value={values.tagline}
              onChange={(event) => set("tagline", event.target.value)}
              maxLength={300}
            />
          </div>
          <div className="field full">
            <label className="field-label" htmlFor="about">
              دەربارەی کۆمپانیا
            </label>
            <textarea
              id="about"
              className="textarea"
              value={values.about}
              onChange={(event) => set("about", event.target.value)}
              rows={5}
              maxLength={4000}
            />
          </div>
        </div>
      </div>

      <div className="admin-form-card">
        <h2>سەرەتای ماڵپەڕ</h2>
        <p className="sub">دەقی سەرەکی و وێنەکانی شێوەی سەرەتا.</p>
        <div className="form-grid-2">
          <div className="field">
            <label className="field-label" htmlFor="heroTitle">
              ناونیشانی سەرەکی
            </label>
            <input
              id="heroTitle"
              className="input"
              value={values.heroTitle}
              onChange={(event) => set("heroTitle", event.target.value)}
              maxLength={160}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="heroTitleAccent">
              ناونیشانی سەرەکی (وشەی سەوز)
            </label>
            <input
              id="heroTitleAccent"
              className="input"
              value={values.heroTitleAccent}
              onChange={(event) => set("heroTitleAccent", event.target.value)}
              maxLength={160}
            />
          </div>
          <div className="field full">
            <label className="field-label" htmlFor="heroSubtitle">
              ژێرنووس
            </label>
            <textarea
              id="heroSubtitle"
              className="textarea"
              value={values.heroSubtitle}
              onChange={(event) => set("heroSubtitle", event.target.value)}
              rows={3}
              maxLength={500}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="establishedYear">
              ساڵی دامەزراندن (بازنەی ڕەش)
            </label>
            <input
              id="establishedYear"
              className="input"
              value={values.establishedYear ?? ""}
              onChange={(event) => set("establishedYear", event.target.value)}
              inputMode="numeric"
              dir="ltr"
              maxLength={4}
              placeholder="2026"
            />
            <p className="field-hint">
              ئەم ژمارەیە لە بازنەی ڕەشی سەر وێنەی سەرەتا دەردەکەوێت. بەتاڵی
              بهێڵە بۆ ئەوەی ساڵی ئێستا خۆکار دەربکەوێت.
            </p>
          </div>
        </div>
        <div className="field" style={{ marginTop: 16 }}>
          <span className="field-label">وێنەکانی سەرەتا</span>
          <HeroImages
            images={values.heroImages}
            onChange={(images) => set("heroImages", images)}
          />
        </div>
      </div>

      <div className="admin-form-card">
        <h2>پەیوەندی</h2>
        <p className="sub">ئەم زانیاریانە لە هێدەر، فوتەر و لاپەڕەی پەیوەندی دەردەکەون.</p>
        <div className="form-grid-2">
          <div className="field">
            <label className="field-label" htmlFor="email">
              ئیمەیل
            </label>
            <input
              id="email"
              className="input"
              type="email"
              value={values.email}
              onChange={(event) => set("email", event.target.value)}
              dir="ltr"
              maxLength={120}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="whatsapp">
              ژمارەی واتساپ (بە کۆدی وڵات، بێ +)
            </label>
            <input
              id="whatsapp"
              className="input"
              value={values.whatsapp}
              onChange={(event) => set("whatsapp", event.target.value)}
              placeholder="9647500000000"
              dir="ltr"
              maxLength={40}
            />
          </div>
          <div className="field full">
            <span className="field-label">ژمارەکانی تەلەفۆن</span>
            <div className="repeat-list">
              {values.phones.map((phone, index) => (
                <div
                  key={index}
                  style={{ display: "flex", gap: 8, alignItems: "center" }}
                >
                  <input
                    className="input"
                    value={phone}
                    onChange={(event) => setPhone(index, event.target.value)}
                    placeholder="+964 750 000 0000"
                    aria-label={`ژمارەی تەلەفۆن ${index + 1}`}
                    dir="ltr"
                    maxLength={40}
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() =>
                      set(
                        "phones",
                        values.phones.filter((_, i) => i !== index),
                      )
                    }
                    aria-label="سڕینەوەی ژمارە"
                  >
                    <Trash size={15} />
                  </button>
                </div>
              ))}
            </div>
            {values.phones.length < 5 && (
              <button
                type="button"
                className="add-row-btn"
                onClick={() => set("phones", [...values.phones, ""])}
              >
                <Plus size={14} />
                ژمارەیەکی تر
              </button>
            )}
          </div>
          <div className="field full">
            <label className="field-label" htmlFor="workingHours">
              کاتی کارکردن
            </label>
            <input
              id="workingHours"
              className="input"
              value={values.workingHours}
              onChange={(event) => set("workingHours", event.target.value)}
              placeholder="شەممە — پێنجشەممە، ٩:٠٠ بەیانی — ٩:٠٠ ئێوارە"
              maxLength={160}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="instagram">
              ئینستاگرام
            </label>
            <input
              id="instagram"
              className="input"
              value={values.instagram}
              onChange={(event) => set("instagram", event.target.value)}
              dir="ltr"
              maxLength={300}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="facebook">
              فەیسبووک
            </label>
            <input
              id="facebook"
              className="input"
              value={values.facebook}
              onChange={(event) => set("facebook", event.target.value)}
              dir="ltr"
              maxLength={300}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="tiktok">
              تیکتۆک
            </label>
            <input
              id="tiktok"
              className="input"
              value={values.tiktok}
              onChange={(event) => set("tiktok", event.target.value)}
              dir="ltr"
              maxLength={300}
            />
          </div>
        </div>
      </div>

      <div className="admin-form-card">
        <h2>ئامارەکان</h2>
        <p className="sub">ژمارە گەورەکان کە لە سەرەتای ماڵپەڕ پیشان دەدرێن.</p>
        <div className="repeat-list">
          {values.stats.map((stat, index) => (
            <div className="repeat-row" key={index}>
              <div className="field">
                <label className="field-label" htmlFor={`stat-value-${index}`}>
                  ژمارە
                </label>
                <input
                  id={`stat-value-${index}`}
                  className="input"
                  value={stat.value}
                  onChange={(event) => setStat(index, { value: event.target.value })}
                  maxLength={20}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor={`stat-label-${index}`}>
                  ناونیشان
                </label>
                <input
                  id={`stat-label-${index}`}
                  className="input"
                  value={stat.label}
                  onChange={(event) => setStat(index, { label: event.target.value })}
                  maxLength={80}
                />
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() =>
                  set(
                    "stats",
                    values.stats.filter((_, i) => i !== index),
                  )
                }
                aria-label="سڕینەوەی ئامار"
              >
                <Trash size={15} />
              </button>
            </div>
          ))}
        </div>
        {values.stats.length < 6 && (
          <button
            type="button"
            className="add-row-btn"
            onClick={() => set("stats", [...values.stats, { value: "", label: "" }])}
          >
            <Plus size={14} />
            ئامارێکی تر
          </button>
        )}
      </div>

      <div className="admin-form-card">
        <h2>لقەکان</h2>
        <p className="sub">
          ناونیشان و ژمارەی هەر لقێک — لە لاپەڕەی پەیوەندی و فوتەر دەردەکەون.
        </p>
        <div className="repeat-list">
          {values.branches.map((branch, index) => (
            <div className="branch-editor" key={branch.id}>
              <div className="branch-editor__head">
                <strong>لق {index + 1}</strong>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() =>
                    set(
                      "branches",
                      values.branches.filter((_, i) => i !== index),
                    )
                  }
                  aria-label={`سڕینەوەی لقی ${branch.name || index + 1}`}
                >
                  <Trash size={15} />
                </button>
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label className="field-label">ناوی لق</label>
                  <input
                    className="input"
                    value={branch.name}
                    onChange={(event) => setBranch(index, { name: event.target.value })}
                    placeholder="هەولێر"
                    maxLength={80}
                  />
                </div>
                <div className="field">
                  <label className="field-label">ژمارەی تەلەفۆن</label>
                  <input
                    className="input"
                    value={branch.phone}
                    onChange={(event) => setBranch(index, { phone: event.target.value })}
                    placeholder="+964 750 000 0000"
                    dir="ltr"
                    maxLength={40}
                  />
                </div>
                <div className="field full">
                  <label className="field-label">ناونیشانی تەواو</label>
                  <input
                    className="input"
                    value={branch.address}
                    onChange={(event) => setBranch(index, { address: event.target.value })}
                    placeholder="شەقام، گەڕەک، نیشانەی نزیک…"
                    maxLength={300}
                  />
                </div>
                <div className="field">
                  <label className="field-label">کاتی کارکردن</label>
                  <input
                    className="input"
                    value={branch.hours}
                    onChange={(event) => setBranch(index, { hours: event.target.value })}
                    maxLength={120}
                  />
                </div>
                <div className="field">
                  <label className="field-label">بەستەری نەخشە</label>
                  <input
                    className="input"
                    value={branch.mapUrl}
                    onChange={(event) => setBranch(index, { mapUrl: event.target.value })}
                    placeholder="https://maps.google.com/?q=…"
                    dir="ltr"
                    maxLength={600}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        {values.branches.length < 12 && (
          <button
            type="button"
            className="add-row-btn"
            onClick={() =>
              set("branches", [
                ...values.branches,
                {
                  id: crypto.randomUUID(),
                  name: "",
                  address: "",
                  phone: "",
                  hours: values.workingHours,
                  mapUrl: "",
                },
              ])
            }
          >
            <Plus size={14} />
            لقێکی تر
          </button>
        )}
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn--green" disabled={busy}>
          <Check size={17} />
          {busy ? "پاشەکەوت دەکرێت…" : "پاشەکەوتکردنی هەموو ڕێکخستنەکان"}
        </button>
      </div>
    </form>
  );
}
