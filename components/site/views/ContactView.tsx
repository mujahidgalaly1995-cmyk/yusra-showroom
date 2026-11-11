"use client";

import ContactForm from "@/components/site/ContactForm";
import {
  ArrowLeft,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  WhatsApp,
} from "@/components/site/Icons";
import { contentOf } from "@/lib/content";
import { useSiteData } from "../SiteDataProvider";
import { digitsOnly } from "@/lib/utils";

export default function ContactView() {
  const { settings, t } = useSiteData();
  const content = contentOf(settings);
  const primaryBranch = settings.branches[0];
  const mapSrc = primaryBranch
    ? `https://www.google.com/maps?q=${encodeURIComponent(
        `${primaryBranch.name}، ${primaryBranch.address}`,
      )}&z=14&output=embed`
    : "";

  return (
    <>
      <header className="page-head page-head--paper">
        <span className="page-head__ghost" aria-hidden="true">
          CONTACT
        </span>
        <div className="container">
          <span className="eyebrow">{t("contact.eyebrow")}</span>
          <h1>{content.contactPageTitle}</h1>
          <p>{content.contactPageSubtitle}</p>
        </div>
      </header>

      <section className="section section--tight">
        <div className="container">
          <div className="contact-layout">
            <div className="contact-cards">
              <div className="contact-card">
                <span className="contact-card__icon">
                  <Phone size={20} />
                </span>
                <div>
                  <h3>{t("contact.phone")}</h3>
                  <div className="phone-list">
                    {settings.phones.map((phone) => (
                      <a key={phone} href={`tel:${digitsOnly(phone)}`} dir="ltr">
                        {phone}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <a className="contact-card" href={`mailto:${settings.email}`}>
                <span className="contact-card__icon">
                  <Mail size={20} />
                </span>
                <div>
                  <h3>{t("contact.email")}</h3>
                  <p dir="ltr" style={{ textAlign: "right" }}>
                    {settings.email}
                  </p>
                </div>
              </a>

              <a
                className="contact-card"
                href={`https://wa.me/${digitsOnly(settings.whatsapp)}`}
                target="_blank"
                rel="noreferrer"
              >
                <span className="contact-card__icon">
                  <WhatsApp size={20} />
                </span>
                <div>
                  <h3>{t("aria.whatsapp")}</h3>
                  <p>{t("contact.whatsappText")}</p>
                </div>
              </a>

              <div className="contact-card">
                <span className="contact-card__icon">
                  <Clock size={20} />
                </span>
                <div>
                  <h3>{t("contact.hours")}</h3>
                  <p>{settings.workingHours}</p>
                </div>
              </div>

              {settings.instagram && (
                <a
                  className="contact-card"
                  href={settings.instagram}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="contact-card__icon">
                    <MessageSquare size={20} />
                  </span>
                  <div>
                    <h3>{t("aria.instagram")}</h3>
                    <p>{t("contact.instagramText")}</p>
                  </div>
                </a>
              )}
            </div>

            <ContactForm
              title={content.contactFormTitle}
              subtitle={content.contactFormSubtitle}
              whatsapp={settings.whatsapp}
              email={settings.email}
            />
          </div>
        </div>
      </section>

      {settings.branches.length > 0 && (
        <section className="section section--tight">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">{content.contactBranchesEyebrow}</span>
                <h2>{content.contactBranchesTitle}</h2>
                <p>{content.contactBranchesText}</p>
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
                    <span>{t("contact.officialBranch")}</span>
                    <a
                      href={branch.mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="link-arrow"
                      style={{ borderBottom: 0, color: "var(--green-deep)" }}
                    >
                      {t("contact.viewMap")}
                      <ArrowLeft size={14} />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {mapSrc && primaryBranch && (
              <div className="map-section" id="map">
                <div className="section-head">
                  <div>
                    <span className="eyebrow">{content.contactMapEyebrow}</span>
                    <h2>{content.contactMapTitle}</h2>
                    <p>
                      {primaryBranch.name} — {primaryBranch.address}
                    </p>
                  </div>
                  <div className="section-head__aside">
                    <a
                      href={primaryBranch.mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="link-arrow"
                    >
                      {t("contact.openInMaps")}
                      <ArrowLeft size={16} />
                    </a>
                  </div>
                </div>
                <div className="map-frame">
                  <iframe
                    src={mapSrc}
                    title={`${t("branch.map")} — ${primaryBranch.name}`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
