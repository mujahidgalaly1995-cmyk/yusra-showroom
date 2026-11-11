"use client";

import Link from "next/link";
import type { Design } from "@/lib/types";
import { designHref } from "@/lib/design-href";
import { useSiteData } from "./SiteDataProvider";
import { ArrowUpLeft } from "./Icons";

export default function FeatureCard({
  design,
  categoryName,
  className = "",
}: {
  design: Design;
  categoryName: string;
  className?: string;
}) {
  const { knownSlugs } = useSiteData();

  return (
    <Link
      href={designHref(design.slug, knownSlugs)}
      className={`feature-card ${className}`.trim()}
    >
      <img src={design.cover} alt={`${design.title} — ${categoryName}`} loading="lazy" />
      <div className="feature-copy">
        <div>
          <span className="feature-cat">{categoryName}</span>
          <h3>{design.title}</h3>
        </div>
        <span className="feature-arrow">
          <ArrowUpLeft size={20} />
        </span>
      </div>
    </Link>
  );
}
