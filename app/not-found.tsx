"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "@/components/site/Icons";
import { useLocalizedMetadata } from "@/components/site/SiteDataProvider";
import { langDir, translateStatic, type Lang, type StringKey } from "@/lib/i18n";
import { localizedLangOf } from "@/lib/localize";

export default function NotFound() {
  const [lang, setLang] = useState<Lang>("ckb");
  useEffect(() => {
    try {
      setLang(localizedLangOf(localStorage.getItem("mg-lang") ?? undefined));
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = langDir(lang);
  }, [lang]);
  const t = (key: StringKey) => translateStatic(key, lang);
  useLocalizedMetadata(`${t("page.notFoundTitle")} | YUSRA SHOWROOM`, t("page.notFoundText"));

  return (
    <div className="not-found">
      <div>
        <span className="brand-mark latin" style={{ margin: "0 auto 18px" }}>
          MG
        </span>
        <div className="not-found__code latin">404</div>
        <h1>{t("page.notFoundTitle")}</h1>
        <p>{t("page.notFoundText")}</p>
        <div
          style={{
            display: "flex",
            gap: 10,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <Link href="/designs" className="btn btn--green">
            {t("about.viewDesigns")}
            <ArrowLeft size={17} />
          </Link>
          <Link href="/" className="btn btn--ghost">
            {t("nav.home")}
          </Link>
        </div>
      </div>
    </div>
  );
}
