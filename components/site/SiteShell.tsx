"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { contentOf } from "@/lib/content";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import SiteDataProvider, {
  useSiteData,
  useLocalizedMetadata,
  type PublicStore,
} from "./SiteDataProvider";
import WhatsAppFloat from "./WhatsAppFloat";

function Chrome({ children }: { children: ReactNode }) {
  const { settings, categories, t } = useSiteData();
  const pathname = usePathname();
  const content = contentOf(settings);

  const page = pathname.replace(/\.html$/, "");
  const title = page === "/about" ? t("nav.about")
    : page === "/contact" ? t("nav.contact")
    : page === "/designs" ? t("nav.designs")
    : null;
  const description = page === "/about" ? settings.about
    : page === "/contact" ? content.contactPageSubtitle
    : page === "/designs" ? content.designsPageSubtitle
    : page === "/" ? settings.tagline : null;
  useLocalizedMetadata(
    page === "/" ? "YUSRA SHOWROOM" : title ? `${title} | YUSRA SHOWROOM` : null,
    description,
  );

  return (
    <>
      <a className="skip-link" href="#main">
        {t("a11y.skip")}
      </a>
      <SiteHeader
        brandName={settings.brandName}
        brandLatin={settings.brandLatin}
        logo={settings.logo}
        ctaLabel={contentOf(settings).headerCta}
      />
      <main id="main">{children}</main>
      <SiteFooter settings={settings} categories={categories} />
      <WhatsAppFloat number={settings.whatsapp} />
    </>
  );
}

export default function SiteShell({
  initial,
  children,
}: {
  initial: PublicStore;
  children: ReactNode;
}) {
  return (
    <SiteDataProvider initial={initial}>
      <Chrome>{children}</Chrome>
    </SiteDataProvider>
  );
}
