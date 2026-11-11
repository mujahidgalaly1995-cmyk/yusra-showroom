"use client";

import { useEffect, useMemo, useState } from "react";
import { fill } from "@/lib/i18n";
import type { Category, Design } from "@/lib/types";
import DesignCard from "./DesignCard";
import { LayoutGrid, Search } from "./Icons";
import { useSiteData } from "./SiteDataProvider";

export default function GalleryBrowser({
  designs,
  categories,
  initialCategory,
}: {
  designs: Design[];
  categories: Category[];
  initialCategory?: string;
}) {
  const [active, setActive] = useState<string>(initialCategory ?? "all");
  const [query, setQuery] = useState("");
  const { t } = useSiteData();

  useEffect(() => {
    if (initialCategory) setActive(initialCategory);
  }, [initialCategory]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const design of designs) {
      map.set(design.categoryId, (map.get(design.categoryId) ?? 0) + 1);
    }
    return map;
  }, [designs]);

  const categoryName = (id: string) =>
    categories.find((category) => category.id === id)?.name ??
    t("common.designWord");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return designs.filter((design) => {
      if (active !== "all" && design.categoryId !== active) return false;
      if (!term) return true;
      const haystack = [
        design.title,
        design.summary,
        design.description,
        design.location,
        design.client,
        categoryName(design.categoryId),
        ...design.services,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, query, designs, categories]);

  return (
    <>
      <div className="gallery-controls">
        <div className="container controls-row">
          <div className="chips" role="group" aria-label={t("gallery.groupLabel")}>
            <button
              type="button"
              className={`chip${active === "all" ? " is-active" : ""}`}
              aria-pressed={active === "all"}
              onClick={() => setActive("all")}
            >
              {t("gallery.all")}
              <span className="chip__count">{designs.length}</span>
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`chip${active === category.id ? " is-active" : ""}`}
                aria-pressed={active === category.id}
                onClick={() => setActive(category.id)}
              >
                {category.name}
                <span className="chip__count">{counts.get(category.id) ?? 0}</span>
              </button>
            ))}
          </div>

          <label className="search-box">
            <Search size={17} />
            <span className="sr-only">{t("gallery.searchLabel")}</span>
            <input
              type="search"
              placeholder={t("gallery.searchPlaceholder")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="container">
        <p className="result-note" aria-live="polite" style={{ paddingTop: 22 }}>
          {filtered.length} {t(filtered.length === 1 ? "common.designWord" : "common.designsWord")}
          {query.trim()
            ? ` ${fill(t("gallery.forQuery"), { q: query.trim() })}`
            : ""}
        </p>

        {filtered.length > 0 ? (
          <div className="gallery-grid">
            {filtered.map((design) => (
              <DesignCard
                key={design.id}
                design={design}
                categoryName={categoryName(design.categoryId)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <LayoutGrid size={34} />
            <h3>{t("gallery.emptyTitle")}</h3>
            <p>{t("gallery.emptyText")}</p>
          </div>
        )}
      </div>
    </>
  );
}
