"use client";

import { useState } from "react";
import { Check } from "@/components/site/Icons";
import { contentOf } from "@/lib/content";
import type { ContentItem, SiteContent, SiteSettings } from "@/lib/types";
import { showSaveToast } from "./ToastHost";

type TextKey = {
  [K in keyof SiteContent]-?: SiteContent[K] extends string ? K : never;
}[keyof SiteContent];

type Field = {
  key: TextKey;
  label: string;
  textarea?: boolean;
  full?: boolean;
  max?: number;
};

type Group = {
  title: string;
  sub?: string;
  fields: Field[];
};

const groups: Group[] = [
  {
    title: "شێوەی سەرەتا",
    sub: "دەقەکانی سەرەوەی لاپەڕەی سەرەتا.",
    fields: [
      { key: "heroEyebrow", label: "دەقی بچووک لە سەر ناونیشان", max: 120 },
      { key: "heroFloatTitle", label: "ناونیشانی کارتی لای وێنە", max: 80 },
      { key: "heroPrimaryCta", label: "دوگمەی یەکەم", max: 60 },
      { key: "heroSecondaryCta", label: "دوگمەی دووەم", max: 60 },
      {
        key: "heroFloatText",
        label: "دەقی کارتی لای وێنە",
        full: true,
        max: 160,
      },
    ],
  },
  {
    title: "دیزاینە تایبەتەکان",
    sub: "بەشی چوار دیزاینە هەڵبژێردراوەکان لە سەرەتا.",
    fields: [
      { key: "featuredEyebrow", label: "دەقی بچووک", max: 80 },
      { key: "featuredLink", label: "دەقی بەستەر", max: 60 },
      { key: "featuredTitle", label: "ناونیشان", max: 140, full: true },
      {
        key: "featuredText",
        label: "باس",
        textarea: true,
        full: true,
        max: 400,
      },
    ],
  },
  {
    title: "بەشی پۆلەکان",
    fields: [
      { key: "categoriesEyebrow", label: "دەقی بچووک", max: 80 },
      { key: "categoriesLink", label: "دەقی بەستەر", max: 60 },
      { key: "categoriesTitle", label: "ناونیشان", max: 140, full: true },
    ],
  },
  {
    title: "بەشی لقەکان",
    fields: [
      { key: "branchesEyebrow", label: "دەقی بچووک", max: 80 },
      { key: "branchesLink", label: "دەقی بەستەر", max: 60 },
      { key: "branchesTitle", label: "ناونیشان", max: 140, full: true },
      { key: "branchesText", label: "باس", textarea: true, full: true, max: 400 },
    ],
  },
  {
    title: "بانگهێشتی کۆتایی (CTA)",
    sub: "بەشی سەوزی کۆتایی لاپەڕەی سەرەتا.",
    fields: [
      { key: "ctaEyebrow", label: "دەقی بچووک", max: 100 },
      { key: "ctaButton", label: "دەقی دوگمە", max: 60 },
      { key: "ctaTitle", label: "ناونیشان", max: 160, full: true },
      { key: "ctaText", label: "باس", textarea: true, full: true, max: 500 },
    ],
  },
  {
    title: "بەشی دەربارە لە سەرەتا",
    sub: "دەقی سەرەکی «دەربارەی کۆمپانیا» لە بەشی ڕێکخستن دەگۆڕدرێت.",
    fields: [
      { key: "aboutEyebrow", label: "دەقی بچووک", max: 80 },
      { key: "aboutLink", label: "دەقی بەستەر", max: 60 },
      { key: "aboutTitle", label: "ناونیشان", max: 200, full: true },
      {
        key: "aboutTitleAccent",
        label: "بەشی سەوزی ناونیشان",
        full: true,
        max: 160,
      },
      { key: "aboutTag", label: "دەقی سەر وێنە", max: 80, full: true },
    ],
  },
  {
    title: "لاپەڕەی دیزاینەکان",
    fields: [
      { key: "designsPageEyebrow", label: "دەقی بچووک", max: 80 },
      { key: "designsPageTitle", label: "ناونیشان", max: 160, full: true },
      {
        key: "designsPageSubtitle",
        label: "باس",
        textarea: true,
        full: true,
        max: 500,
      },
    ],
  },
  {
    title: "لاپەڕەی دەربارە",
    fields: [
      { key: "aboutPageTitle", label: "ناونیشانی سەرەکی", max: 200, full: true },
      { key: "storyEyebrow", label: "دەقی بچووکی چیرۆک", max: 80 },
      { key: "storyTitle", label: "ناونیشانی چیرۆک", max: 200 },
      {
        key: "storyText",
        label: "دەقی دووەمی چیرۆک",
        textarea: true,
        full: true,
        max: 1000,
      },
      { key: "processEyebrow", label: "دەقی بچووکی پرۆسە", max: 80 },
      { key: "processTitle", label: "ناونیشانی پرۆسە", max: 160 },
      {
        key: "processText",
        label: "باسی پرۆسە",
        textarea: true,
        full: true,
        max: 400,
      },
      { key: "experienceEyebrow", label: "دەقی بچووکی ئەزموون", max: 80 },
      { key: "experienceTitle", label: "ناونیشانی ئەزموون", max: 200 },
      {
        key: "experienceText",
        label: "باسی ئەزموون",
        textarea: true,
        full: true,
        max: 800,
      },
      { key: "aboutCtaEyebrow", label: "دەقی بچووکی بانگهێشت", max: 100 },
      { key: "aboutCtaButton", label: "دەقی دوگمە", max: 60 },
      { key: "aboutCtaTitle", label: "ناونیشانی بانگهێشت", max: 200, full: true },
      {
        key: "aboutCtaText",
        label: "باسی بانگهێشت",
        textarea: true,
        full: true,
        max: 400,
      },
    ],
  },
  {
    title: "لاپەڕەی پەیوەندی",
    fields: [
      { key: "contactPageTitle", label: "ناونیشانی سەرەکی", max: 200 },
      { key: "contactBranchesEyebrow", label: "دەقی بچووکی لقەکان", max: 80 },
      { key: "contactMapEyebrow", label: "دەقی بچووکی نەخشە", max: 80 },
      { key: "contactMapTitle", label: "ناونیشانی نەخشە", max: 160 },
      {
        key: "contactPageSubtitle",
        label: "باسی سەرەوە",
        textarea: true,
        full: true,
        max: 500,
      },
      { key: "contactFormTitle", label: "ناونیشانی فۆرم", max: 120 },
      { key: "contactBranchesTitle", label: "ناونیشانی لقەکان", max: 160 },
      {
        key: "contactFormSubtitle",
        label: "باسی فۆرم",
        textarea: true,
        full: true,
        max: 300,
      },
      {
        key: "contactBranchesText",
        label: "باسی لقەکان",
        textarea: true,
        full: true,
        max: 400,
      },
    ],
  },
  {
    title: "ناوەڕۆکی گشتی",
    sub: "دەقەکان لە هێدەر و فوتەری هەموو لاپەڕەکان.",
    fields: [
      { key: "headerCta", label: "دەقی دوگمەی هێدەر", max: 40 },
      { key: "footerCtaButton", label: "دەقی دوگمەی فوتەر", max: 60 },
      { key: "footerCtaTitle", label: "ناونیشانی فوتەر", max: 160, full: true },
      {
        key: "footerCtaText",
        label: "باسی فوتەر",
        textarea: true,
        full: true,
        max: 400,
      },
      { key: "footerNote", label: "دەقی مافی چاپ", max: 200, full: true },
    ],
  },
];

export default function ContentForm({ settings }: { settings: SiteSettings }) {
  const [content, setContent] = useState<SiteContent>(() => contentOf(settings));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) =>
    setContent((current) => ({ ...current, [key]: value }));

  const setItem = (
    key: "values" | "steps",
    index: number,
    patch: Partial<ContentItem>,
  ) =>
    setContent((current) => ({
      ...current,
      [key]: current[key].map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    }));

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: { ...content, translations: undefined } }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "پاشەکەوتکردن سەرکەوتوو نەبوو.");
        return;
      }
      showSaveToast("ناوەڕۆکی لاپەڕەکان بە سەرکەوتوویی پاشەکەوتکرا.");
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو.");
    } finally {
      setBusy(false);
    }
  };

  const renderGroup = (group: Group) => (
    <div className="admin-form-card" key={group.title}>
      <h2>{group.title}</h2>
      {group.sub && <p className="sub">{group.sub}</p>}
      <div className="form-grid-2">
        {group.fields.map((field) => (
          <div
            className={`field${field.full ? " full" : ""}`}
            key={field.key}
          >
            <label className="field-label" htmlFor={`content-${field.key}`}>
              {field.label}
            </label>
            {field.textarea ? (
              <textarea
                id={`content-${field.key}`}
                className="textarea"
                value={content[field.key]}
                onChange={(event) => set(field.key, event.target.value)}
                rows={3}
                maxLength={field.max}
              />
            ) : (
              <input
                id={`content-${field.key}`}
                className="input"
                value={content[field.key]}
                onChange={(event) => set(field.key, event.target.value)}
                maxLength={field.max}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const itemsEditor = (
    key: "values" | "steps",
    title: string,
    sub: string,
    fields: Field[],
  ) => (
    <div className="admin-form-card" key={key}>
      <h2>{title}</h2>
      <p className="sub">{sub}</p>
      <div className="form-grid-2">
        {fields.map((field) => (
          <div className="field" key={field.key}>
            <label className="field-label" htmlFor={`content-${field.key}`}>
              {field.label}
            </label>
            <input
              id={`content-${field.key}`}
              className="input"
              value={content[field.key]}
              onChange={(event) => set(field.key, event.target.value)}
              maxLength={field.max}
            />
          </div>
        ))}
      </div>
      <div className="repeat-list" style={{ marginTop: 16 }}>
        {content[key].map((item, index) => (
          <div className="branch-editor" key={`${key}-${index}`}>
            <div className="branch-editor__head">
              <strong>
                {key === "values" ? "بەها" : "قۆناغ"} {index + 1}
              </strong>
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label className="field-label">ناونیشان</label>
                <input
                  className="input"
                  value={item.title}
                  onChange={(event) =>
                    setItem(key, index, { title: event.target.value })
                  }
                  maxLength={120}
                />
              </div>
              <div className="field">
                <label className="field-label">دەق</label>
                <input
                  className="input"
                  value={item.text}
                  onChange={(event) =>
                    setItem(key, index, { text: event.target.value })
                  }
                  maxLength={500}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <form onSubmit={submit} noValidate>
      <div className="admin-head">
        <div>
          <h1>ناوەڕۆکی لاپەڕەکان</h1>
          <p>هەموو دەقەکانی سەرەتا، دەربارە، دیزاینەکان و پەیوەندی لێرە بگۆڕە.</p>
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

      {renderGroup(groups[0])}

      <div className="admin-form-card">
        <h2>مارکی (دەقی جوڵاو)</h2>
        <p className="sub">هەر دێرێک لە سەر هێڵێکی نوێ بنووسە.</p>
        <div className="field">
          <label className="field-label" htmlFor="content-marquee">
            دێرەکان
          </label>
          <textarea
            id="content-marquee"
            className="textarea"
            value={content.marquee.join("\n")}
            onChange={(event) =>
              set("marquee", event.target.value.split("\n"))
            }
            rows={8}
          />
        </div>
      </div>

      {groups.slice(1, 6).map(renderGroup)}

      {itemsEditor(
        "values",
        "بەهاکانی لاپەڕەی دەربارە",
        "سێ کارتی بەها لە لاپەڕەی دەربارە.",
        [
          { key: "valuesEyebrow", label: "دەقی بچووک", max: 80 },
          { key: "valuesTitle", label: "ناونیشانی بەش", max: 160 },
        ],
      )}

      {itemsEditor(
        "steps",
        "قۆناغەکانی کار",
        "چوار قۆناغی پرۆسە لە لاپەڕەی دەربارە.",
        [],
      )}

      {groups.slice(6).map(renderGroup)}

      <div className="form-actions">
        <button type="submit" className="btn btn--green" disabled={busy}>
          <Check size={17} />
          {busy ? "پاشەکەوت دەکرێت…" : "پاشەکەوتکردنی ناوەڕۆک"}
        </button>
      </div>
    </form>
  );
}
