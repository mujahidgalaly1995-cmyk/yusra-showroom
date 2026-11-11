"use client";

import Link from "next/link";
import DesignCard from "@/components/site/DesignCard";
import DesignGallery from "@/components/site/DesignGallery";
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  ImageIcon,
  MapPin,
  Ruler,
  Sparkles,
} from "@/components/site/Icons";
import { useLocalizedMetadata, useSiteData } from "../SiteDataProvider";

export default function DesignDetailView({ slug }: { slug: string }) {
  const { settings, categories, designs, t } = useSiteData();
  const design = designs.find(
    (item) => item.slug === slug || item.id === slug,
  );

  useLocalizedMetadata(
    `${design?.title || t("detail.notFoundTitle")} | YUSRA SHOWROOM`,
    design?.summary || t("detail.notFoundText"),
  );

  if (!design) {
    return (
      <section className="section" style={{ paddingTop: 90 }}>
        <div className="container">
          <div className="empty-state">
            <ImageIcon size={34} />
            <h3>{t("detail.notFoundTitle")}</h3>
            <p>{t("detail.notFoundText")}</p>
            <Link
              href="/designs"
              className="btn btn--green"
              style={{ marginTop: 18 }}
            >
              {t("detail.back")}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const category =
    categories.find((item) => item.id === design.categoryId) ?? null;
  const categoryName = category?.name ?? t("common.designWord");

  const related = designs
    .filter((item) => item.id !== design.id)
    .sort((a, b) => {
      const scoreA = a.categoryId === design.categoryId ? 0 : 1;
      const scoreB = b.categoryId === design.categoryId ? 0 : 1;
      if (scoreA !== scoreB) return scoreA - scoreB;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .slice(0, 3);

  const imageCount = design.images.length > 0 ? design.images.length : 1;

  return (
    <>
      <div className="container detail-wrap">
        <section className="detail-hero">
          <img src={design.cover} alt={design.title} />
          <div className="detail-hero__inner">
            <Link href="/designs" className="detail-crumb">
              <ChevronRight size={14} />
              {t("detail.back")}
            </Link>
            <h1>{design.title}</h1>
            <p className="detail-hero__summary">{design.summary}</p>
            <div className="detail-hero__meta">
              <span className="meta-pill">{categoryName}</span>
              {design.location && (
                <span className="meta-pill">
                  <MapPin size={13} />
                  {design.location}
                </span>
              )}
              {design.year && (
                <span className="meta-pill">
                  <Calendar size={13} />
                  {design.year}
                </span>
              )}
              <span className="meta-pill">
                <ImageIcon size={13} />
                {imageCount} {t("common.imagesWord")}
              </span>
            </div>
          </div>
        </section>

        <div className="detail-layout">
          <div>
            <div className="detail-copy">
              <h2>{t("detail.aboutProject")}</h2>
              <p>{design.description || design.summary}</p>
            </div>
            <div style={{ marginTop: 42 }}>
              <DesignGallery design={design} />
            </div>
          </div>

          <aside className="detail-sidebar">
            <div className="panel">
              <h3>
                <Ruler size={18} />
                {t("detail.projectInfo")}
              </h3>
              <div className="spec-list">
                <div className="spec">
                  <dt>{t("detail.category")}</dt>
                  <dd>{categoryName}</dd>
                </div>
                {design.year && (
                  <div className="spec">
                    <dt>{t("detail.year")}</dt>
                    <dd>{design.year}</dd>
                  </div>
                )}
                {design.location && (
                  <div className="spec">
                    <dt>{t("detail.location")}</dt>
                    <dd>{design.location}</dd>
                  </div>
                )}
                {design.area && (
                  <div className="spec">
                    <dt>{t("detail.area")}</dt>
                    <dd>{design.area}</dd>
                  </div>
                )}
                {design.client && (
                  <div className="spec">
                    <dt>{t("detail.client")}</dt>
                    <dd>{design.client}</dd>
                  </div>
                )}
                <div className="spec">
                  <dt>{t("detail.images")}</dt>
                  <dd>{imageCount}</dd>
                </div>
              </div>
            </div>

            {design.services.length > 0 && (
              <div className="panel">
                <h3>
                  <Sparkles size={18} />
                  {t("detail.services")}
                </h3>
                <div className="tags">
                  {design.services.map((service) => (
                    <span className="tag" key={service}>
                      {service}
                    </span>
                  ))}
                </div>
              </div>
            )}

          </aside>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section section--tight">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">{t("detail.relatedEyebrow")}</span>
                <h2>{t("detail.relatedTitle")}</h2>
              </div>
              <div className="section-head__aside">
                <Link href="/designs" className="link-arrow">
                  {t("detail.allDesigns")}
                  <ArrowLeft size={16} />
                </Link>
              </div>
            </div>
            <div className="related-grid">
              {related.map((item) => (
                <DesignCard
                  key={item.id}
                  design={item}
                  categoryName={
                    categories.find(
                      (categoryItem) => categoryItem.id === item.categoryId,
                    )?.name ?? t("common.designWord")
                  }
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section section--tight">
        <div className="container">
          <div className="cta-panel">
            <div>
              <span className="cta-panel__eyebrow">
                <Sparkles size={14} />
                {t("detail.ctaEyebrow")}
              </span>
              <h2>{t("detail.ctaTitle")}</h2>
              <p>{t("detail.ctaText")}</p>
            </div>
            <div className="cta-panel__actions">
              <Link href="/contact" className="btn btn--light">
                {t("detail.ctaButton")}
                <ArrowLeft size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
