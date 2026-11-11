"use client";

import { useEffect, useState } from "react";
import GalleryBrowser from "@/components/site/GalleryBrowser";
import { LayoutGrid, Star } from "@/components/site/Icons";
import { contentOf } from "@/lib/content";
import { useSiteData } from "../SiteDataProvider";

export default function DesignsView() {
  const { settings, categories, designs, t } = useSiteData();
  const content = contentOf(settings);
  const [requested, setRequested] = useState<string | undefined>(undefined);

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("category");
    setRequested(value ?? undefined);
  }, []);

  const matched = requested
    ? categories.find((category) =>
        [category.id, category.name, category.nameAr, category.nameEn].includes(
          requested,
        ),
      )
    : undefined;

  const list = designs
    .filter((design) => design.status === "published")
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const featuredCount = list.filter((design) => design.featured).length;

  return (
    <>
      <header className="page-head page-head--paper">
        <span className="page-head__ghost" aria-hidden="true">
          PORTFOLIO
        </span>
        <div className="container">
          <span className="eyebrow">{content.designsPageEyebrow}</span>
          <h1>{content.designsPageTitle}</h1>
          <p>{content.designsPageSubtitle}</p>
          <div className="page-head__meta">
            <span>
              <LayoutGrid size={15} />
              {list.length} {t(list.length === 1 ? "common.designWord" : "common.designsWord")}
            </span>
            <span>
              <Star size={15} />
              {featuredCount} {t("common.featuredWord")}
            </span>
          </div>
        </div>
      </header>

      <GalleryBrowser
        designs={list}
        categories={categories}
        initialCategory={matched?.id}
      />
    </>
  );
}
