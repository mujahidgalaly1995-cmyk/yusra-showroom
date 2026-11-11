"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Clock,
  Leaf,
  MapPin,
  Phone,
  Ruler,
  Sparkles,
} from "@/components/site/Icons";
import { contentOf } from "@/lib/content";
import { useSiteData } from "../SiteDataProvider";
import { digitsOnly } from "@/lib/utils";

const valueIcons = [Sparkles, Leaf, Ruler];

export default function AboutView() {
  const { settings, designs, t } = useSiteData();
  const content = contentOf(settings);
  const image =
    settings.heroImages[1] ||
    designs.find((design) => design.cover)?.cover ||
    "/uploads/living-02.jpg";

  return (
    <>
      <header className="page-head">
        <span className="page-head__ghost" aria-hidden="true">
          STUDIO
        </span>
        <div className="container">
          <span className="eyebrow">{t("about.eyebrow")}</span>
          <h1>{content.aboutPageTitle}</h1>
          <p>{settings.tagline}</p>
        </div>
      </header>

      <section className="section section--tight">
        <div className="container">
          <div className="split">
            <div>
              <span className="eyebrow">{content.storyEyebrow}</span>
              <h2>{content.storyTitle}</h2>
              <p>{settings.about}</p>
              <p>{content.storyText}</p>
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  flexWrap: "wrap",
                  marginTop: 26,
                }}
              >
                <Link href="/designs" className="btn btn--dark">
                  {t("about.viewDesigns")}
                  <ArrowLeft size={17} />
                </Link>
                <Link href="/contact" className="btn btn--ghost">
                  {t("nav.contact")}
                </Link>
              </div>
            </div>
            <div className="split-media">
              <img src={image} alt={`${t("common.designAlt")} ${settings.brandName}`} loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--paper">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">{content.valuesEyebrow}</span>
              <h2>{content.valuesTitle}</h2>
            </div>
          </div>
          <div className="values-grid">
            {content.values.map((value, index) => {
              const Icon = valueIcons[index % valueIcons.length];
              return (
                <div className="value-card" key={`${value.title}-${index}`}>
                  <span className="value-icon">
                    <Icon size={21} />
                  </span>
                  <h3>{value.title}</h3>
                  <p>{value.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">{content.processEyebrow}</span>
              <h2>{content.processTitle}</h2>
              <p>{content.processText}</p>
            </div>
          </div>
          <div className="process">
            {content.steps.map((step, index) => (
              <div className="process-step" key={`${step.title}-${index}`}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="about-dark">
            <div className="about-grid">
              <div>
                <span className="eyebrow eyebrow--onDark">
                  <Award size={13} style={{ display: "inline" }} />{" "}
                  {content.experienceEyebrow}
                </span>
                <h2>{content.experienceTitle}</h2>
                <p>{content.experienceText}</p>
              </div>
              <div className="split-media">
                <img
                  src={settings.heroImages[2] || image}
                  alt={`${t("common.designAlt")} ${settings.brandName}`}
                  loading="lazy"
                />
              </div>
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

      {settings.branches.length > 0 && (
        <section className="section section--tight">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">{t("about.visitUs")}</span>
                <h2>{t("about.branches")}</h2>
              </div>
              <div className="section-head__aside">
                <Link href="/contact" className="link-arrow">
                  {t("about.mapContact")}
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
                    <span>{settings.brandLatin}</span>
                    <a
                      href={branch.mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="link-arrow"
                      style={{ borderBottom: 0, color: "var(--green-deep)" }}
                    >
                      {t("branch.map")}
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
                {content.aboutCtaEyebrow}
              </span>
              <h2>{content.aboutCtaTitle}</h2>
              <p>{content.aboutCtaText}</p>
            </div>
            <div className="cta-panel__actions">
              <Link href="/contact" className="btn btn--light">
                {content.aboutCtaButton}
                <ArrowLeft size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
