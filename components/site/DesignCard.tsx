"use client";

import Link from "next/link";
import type { Design } from "@/lib/types";
import { designHref } from "@/lib/design-href";
import { useSiteData } from "./SiteDataProvider";
import { ArrowUpLeft, ImageIcon, Star } from "./Icons";

export default function DesignCard({
  design,
  categoryName,
}: {
  design: Design;
  categoryName: string;
}) {
  const { knownSlugs, t } = useSiteData();

  return (
    <Link href={designHref(design.slug, knownSlugs)} className="design-card">
      <div className="design-media">
        <img
          src={design.cover}
          alt={`${design.title} — ${categoryName}`}
          loading="lazy"
        />
        <span className="design-badge">{categoryName}</span>
        <span className="design-arrow">
          <ArrowUpLeft size={18} />
        </span>
      </div>
      <div>
        <h3 className="design-title">{design.title}</h3>
        <p className="design-summary">{design.summary}</p>
        <div className="design-card__foot">
          <span>
            <ImageIcon size={14} />
            {design.images.length} {t("common.imagesWord")}
          </span>
          <span>
            {design.featured && <Star size={13} style={{ color: "var(--green)" }} />}
            {design.location || design.year}
          </span>
        </div>
      </div>
    </Link>
  );
}
