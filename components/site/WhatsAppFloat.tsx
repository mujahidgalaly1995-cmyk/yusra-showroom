"use client";

import { digitsOnly } from "@/lib/utils";
import { WhatsApp } from "./Icons";
import { useSiteData } from "./SiteDataProvider";

export default function WhatsAppFloat({ number }: { number: string }) {
  const { t } = useSiteData();
  const digits = digitsOnly(number);
  if (!digits) return null;
  const text = encodeURIComponent(t("float.whatsappText"));
  return (
    <a
      className="wa-float"
      href={`https://wa.me/${digits}?text=${text}`}
      target="_blank"
      rel="noreferrer"
      aria-label={t("float.whatsapp")}
      title={t("float.whatsapp")}
    >
      <WhatsApp size={24} />
    </a>
  );
}
