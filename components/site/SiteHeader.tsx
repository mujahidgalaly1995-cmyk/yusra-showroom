"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LANG_LABELS, LANGS } from "@/lib/i18n";
import { ArrowLeft, Close, Lock, Menu, Phone } from "./Icons";
import { useSiteData } from "./SiteDataProvider";

export default function SiteHeader({
  brandName,
  brandLatin,
  logo,
  ctaLabel = "پەیوەندی",
}: {
  brandName: string;
  brandLatin: string;
  logo?: string;
  ctaLabel?: string;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { lang, setLang, t } = useSiteData();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/designs", label: t("nav.designs") },
    { href: "/about", label: t("nav.about") },
    { href: "/contact", label: t("nav.contact") },
  ];

  const langSwitch = (
    <div className="lang-switch" role="group" aria-label={t("header.langLabel")}>
      {LANGS.map((item) => (
        <button
          key={item}
          type="button"
          className={`lang-switch__btn${lang === item ? " is-active" : ""}`}
          aria-pressed={lang === item}
          onClick={() => setLang(item)}
        >
          {lang === "en"
            ? { ckb: "Kurdish", ar: "Arabic", en: "English" }[item]
            : LANG_LABELS[item]}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="container header-inner">
          <Link
            href="/"
            className={`brand${logo ? " brand--has-logo" : ""}`}
            aria-label={`${brandName} — ${t("nav.home")}`}
          >
            {logo ? (
              <img className="brand-logo" src={logo} alt={brandName} />
            ) : (
              <span className="brand-mark latin">MG</span>
            )}
            <span className="brand-text">
              <span className="brand-name">{brandName}</span>
              <span className="brand-sub">{brandLatin}</span>
            </span>
          </Link>

          <nav className="site-nav" aria-label={t("header.mainNav")}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link${isActive(link.href) ? " is-active" : ""}`}
                aria-current={isActive(link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            {langSwitch}
            {process.env.NEXT_PUBLIC_STATIC !== "1" && (
              <Link
                href="/admin"
                className="header-admin"
                aria-label={t("header.admin")}
                title={t("header.admin")}
              >
                <Lock size={17} />
              </Link>
            )}
            <Link href="/contact" className="btn btn--green btn--sm">
              <Phone size={16} />
              {ctaLabel}
            </Link>
            <button
              type="button"
              className="menu-toggle"
              aria-label={open ? t("header.menuClose") : t("header.menuOpen")}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <Close size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="mobile-menu" id="mobile-menu">
          <nav aria-label={t("header.mobileNav")}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`mobile-link${isActive(link.href) ? " is-active" : ""}`}
                onClick={() => setOpen(false)}
              >
                {link.label}
                <ArrowLeft size={18} />
              </Link>
            ))}
          </nav>
          <div className="mobile-menu__cta">
            {langSwitch}
            <Link
              href="/contact"
              className="btn btn--green"
              onClick={() => setOpen(false)}
            >
              <Phone size={17} />
              {ctaLabel}
            </Link>
            {process.env.NEXT_PUBLIC_STATIC !== "1" && (
              <Link href="/admin" className="btn btn--ghost">
                <Lock size={17} />
                {t("header.admin")}
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
