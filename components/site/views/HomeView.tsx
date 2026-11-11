"use client";

import Link from "next/link";
import FeatureCard from "@/components/site/FeatureCard";
import Marquee from "@/components/site/Marquee";
import Reveal from "@/components/site/Reveal";
import {
  ArrowLeft,
  Clock,
  Leaf,
  MapPin,
  Phone,
  Sparkles,
} from "@/components/site/Icons";
import { contentOf } from "@/lib/content";
import { useSiteData } from "../SiteDataProvider";
import { digitsOnly } from "@/lib/utils";
import type { Design } from "@/lib/types";

export default function HomeView() {
  const { settings, categories, designs, t } = useSiteData();
  const content = contentOf(settings);

  const published = [...designs]
    .filter((design) => design.status === "published")
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const featured: Design[] = published.slice(0, 4);
  const categoryName = (id: string) =>
    categories.find((category) => category.id === id)?.name ??
    t("common.designWord");

  const fallbackImages = featured.map((design) => design.cover);
  const heroImages = [...settings.heroImages, ...fallbackImages]
    .filter(Boolean)
    .slice(0, 3);

  const aboutImage =
    published.find((design) => design.id !== featured[0]?.id)?.cover ||
    heroImages[0];
  const phone = settings.phones[0] ?? "";

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">
              {settings.brandLatin} · {content.heroEyebrow}
            </span>
            <h1 className="hero-title">
              {settings.heroTitle}{" "}
              <span className="hero-accent">{settings.heroTitleAccent}</span>
            </h1>
            <p className="hero-sub">{settings.heroSubtitle}</p>
            <div className="hero-actions">
              <Link href="/designs" className="btn btn--dark">
                {content.heroPrimaryCta}
                <ArrowLeft size={18} />
              </Link>
              <Link href="/contact" className="btn btn--ghost">
                <Phone size={17} />
                {content.heroSecondaryCta}
              </Link>
            </div>
            <div className="hero-stats">
              {settings.stats.slice(0, 4).map((stat) => (
                <div className="hero-stat" key={stat.label}>
                  <div className="hero-stat-value">{stat.value}</div>
                  <div className="hero-stat-label">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="hero-media" aria-hidden="true">
            {heroImages.map((image, index) => (
              <div
                key={`${image}-${index}`}
                className={`hero-shot ${
                  index === 0
                    ? "hero-shot--main"
                    : index === 1
                      ? "hero-shot--top"
                      : "hero-shot--bottom"
                }`}
              >
                <img
                  src={image}
                  alt=""
                  loading={index === 0 ? "eager" : "lazy"}
                />
              </div>
            ))}
            <div className="hero-float">
              <span className="hero-float__icon">
                <Sparkles size={20} />
              </span>
              <span>
                <strong>{content.heroFloatTitle}</strong>
                <span>{content.heroFloatText}</span>
              </span>
            </div>
            <div className="hero-year latin">
              <span>EST.</span>
              <strong>{settings.establishedYear || new Date().getFullYear()}</strong>
            </div>
          </div>
        </div>
      </section>

      <Marquee items={content.marquee} />

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">{content.featuredEyebrow}</span>
              <h2>{content.featuredTitle}</h2>
              <p>{content.featuredText}</p>
            </div>
            <div className="section-head__aside">
              <Link href="/designs" className="link-arrow">
                {content.featuredLink}
                <ArrowLeft size={16} />
              </Link>
            </div>
          </div>

          {featured.length > 0 && (
            <div className="bento">
              {featured.map((design, index) => (
                <Reveal
                  key={design.id}
                  className="bento-item"
                  delay={index * 80}
                >
                  <FeatureCard
                    design={design}
                    categoryName={categoryName(design.categoryId)}
                  />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="about-dark">
            <div className="about-grid">
              <Reveal>
                <span className="eyebrow eyebrow--onDark">{content.aboutEyebrow}</span>
                <h2>
                  {content.aboutTitle} <em>{content.aboutTitleAccent}</em>.
                </h2>
                <p>{settings.about}</p>
                <div style={{ marginTop: 26 }}>
                  <Link href="/about" className="btn btn--light btn--sm">
                    {content.aboutLink}
                    <ArrowLeft size={16} />
                  </Link>
                </div>
              </Reveal>
              {aboutImage && (
                <Reveal delay={120}>
                  <div className="about-media">
                    <img
                      src={aboutImage}
                      alt={`${t("common.designAlt")} ${settings.brandName}`}
                      loading="lazy"
                    />
                    <span className="about-media__tag">
                      <Leaf
                        size={14}
                        style={{ display: "inline", marginInlineEnd: 6 }}
                      />
                      {content.aboutTag}
                    </span>
                  </div>
                </Reveal>
              )}
            </div>
            <div className="about-stats">
              {settings.stats.map((stat) => (
                <div className="about-stat" key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="section section--paper">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">{content.categoriesEyebrow}</span>
                <h2>{content.categoriesTitle}</h2>
              </div>
              <div className="section-head__aside">
                <Link href="/designs" className="link-arrow">
                  {content.categoriesLink}
                  <ArrowLeft size={16} />
                </Link>
              </div>
            </div>
            <div className="cat-grid">
              {categories.map((category, index) => {
                const count = published.filter(
                  (design) => design.categoryId === category.id,
                ).length;
                return (
                  <Link
                    key={category.id}
                    href={`/designs?category=${encodeURIComponent(category.name)}`}
                    className="cat-card"
                  >
                    <span className="cat-card__main">
                      <span className="cat-card__index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>
                        <span className="cat-card__name">{category.name}</span>
                        <span
                          className="cat-card__count"
                          style={{ display: "block" }}
                        >
                          {count} {t(count === 1 ? "common.designWord" : "common.designsWord")}
                        </span>
                      </span>
                    </span>
                    <ArrowLeft size={18} />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {settings.branches.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">{content.branchesEyebrow}</span>
                <h2>{content.branchesTitle}</h2>
                <p>{content.branchesText}</p>
              </div>
              <div className="section-head__aside">
                <Link href="/contact" className="link-arrow">
                  {content.branchesLink}
                  <ArrowLeft size={16} />
                </Link>
              </div>
            </div>
            <div className="branches-grid">
              {settings.branches.map((branch) => (
                <div className="branch-card" key={branch.id}>
                  <div className="branch-head">
                    <span className="branch-name">{branch.name}</span>
                    <span className="branch-icon">
                      <MapPin size={19} />
                    </span>
                  </div>
                  <p className="branch-line">
                    <MapPin size={15} />
                    <span>{branch.address}</span>
                  </p>
                  {branch.phone && (
                    <p className="branch-line">
                      <Phone size={15} />
                      <a href={`tel:${digitsOnly(branch.phone)}`} dir="ltr">
                        {branch.phone}
                      </a>
                    </p>
                  )}
                  <p className="branch-line">
                    <Clock size={15} />
                    <span>{branch.hours || settings.workingHours}</span>
                  </p>
                  <div className="branch-foot">
                    <span>{t("branch.openNow")}</span>
                    <a
                      href={branch.mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="link-arrow"
                      style={{ borderBottom: 0, color: "var(--green-deep)" }}
                    >
                      {t("branch.mapLink")}
                      <ArrowLeft size={14} />
                    </a>
                  </div>
                </div>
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
                {content.ctaEyebrow}
              </span>
              <h2>{content.ctaTitle}</h2>
              <p>{content.ctaText}</p>
            </div>
            <div className="cta-panel__actions">
              <Link href="/contact" className="btn btn--light">
                {content.ctaButton}
                <ArrowLeft size={17} />
              </Link>
              {phone && (
                <a
                  href={`tel:${digitsOnly(phone)}`}
                  className="btn btn--onGreen"
                  dir="ltr"
                >
                  <Phone size={17} />
                  {phone}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
