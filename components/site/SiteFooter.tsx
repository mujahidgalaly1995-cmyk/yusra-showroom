"use client";

import Link from "next/link";
import { contentOf } from "@/lib/content";
import type { Category, SiteSettings } from "@/lib/types";
import { digitsOnly } from "@/lib/utils";
import {
  ArrowLeft,
  Clock,
  Facebook,
  Instagram,
  Lock,
  Mail,
  MapPin,
  Phone,
  WhatsApp,
} from "./Icons";
import { useSiteData } from "./SiteDataProvider";

export default function SiteFooter({
  settings,
  categories,
}: {
  settings: SiteSettings;
  categories: Category[];
}) {
  const year = new Date().getFullYear();
  const content = contentOf(settings);
  const { t } = useSiteData();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link
              href="/"
              className={`brand${settings.logo ? " brand--has-logo" : ""}`}
              aria-label={`${settings.brandName} — ${t("nav.home")}`}
            >
              {settings.logo ? (
                <img
                  className="brand-logo"
                  src={settings.logo}
                  alt={settings.brandName}
                />
              ) : (
                <span className="brand-mark latin">MG</span>
              )}
              <span className="brand-text">
                <span className="brand-name">{settings.brandName}</span>
                <span className="brand-sub">{settings.brandLatin}</span>
              </span>
            </Link>
            <p>{settings.tagline}</p>
            <div className="social-row">
              {settings.instagram && (
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t("aria.instagram")}
                >
                  <Instagram size={17} />
                </a>
              )}
              {settings.facebook && (
                <a
                  href={settings.facebook}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t("aria.facebook")}
                >
                  <Facebook size={17} />
                </a>
              )}
              {settings.whatsapp && (
                <a
                  href={`https://wa.me/${digitsOnly(settings.whatsapp)}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t("aria.whatsapp")}
                >
                  <WhatsApp size={17} />
                </a>
              )}
              {settings.email && (
                <a href={`mailto:${settings.email}`} aria-label={t("aria.email")}>
                  <Mail size={17} />
                </a>
              )}
            </div>
          </div>

          <div className="footer-col">
            <h4>{t("footer.pages")}</h4>
            <ul>
              <li>
                <Link href="/">{t("nav.home")}</Link>
              </li>
              <li>
                <Link href="/designs">{t("footer.allDesigns")}</Link>
              </li>
              <li>
                <Link href="/about">{t("nav.about")}</Link>
              </li>
              <li>
                <Link href="/contact">{t("nav.contact")}</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>{t("footer.categories")}</h4>
            <ul>
              {categories.slice(0, 5).map((category) => (
                <li key={category.id}>
                  <Link href={`/designs?category=${encodeURIComponent(category.name)}`}>
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <div className="footer-cta">
              <h4>{content.footerCtaTitle}</h4>
              <p>{content.footerCtaText}</p>
              <Link href="/contact" className="btn btn--green btn--sm">
                {content.footerCtaButton}
                <ArrowLeft size={16} />
              </Link>
              <ul style={{ marginTop: 18 }}>
                {settings.phones.slice(0, 1).map((phone) => (
                  <li key={phone}>
                    <a href={`tel:${digitsOnly(phone)}`} dir="ltr">
                      <Phone size={15} />
                      {phone}
                    </a>
                  </li>
                ))}
                <li>
                  <a href={`mailto:${settings.email}`}>
                    <Mail size={15} />
                    {settings.email}
                  </a>
                </li>
                <li>
                  <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
                    <Clock size={15} />
                    {settings.workingHours}
                  </span>
                </li>
                {settings.branches.slice(0, 1).map((branch) => (
                  <li key={branch.id}>
                    <a href={branch.mapUrl} target="_blank" rel="noreferrer">
                      <MapPin size={15} />
                      {branch.name} — {branch.address}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {year} {settings.brandName}. {content.footerNote}
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            {process.env.NEXT_PUBLIC_STATIC !== "1" && (
              <>
                <Link
                  href="/admin"
                  style={{ display: "inline-flex", gap: 5, alignItems: "center" }}
                >
                  <Lock size={12} />
                  {t("footer.admin")}
                </Link>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{settings.brandLatin}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
