import type { Metadata } from "next";
import ContactView from "@/components/site/views/ContactView";

export const metadata: Metadata = {
  title: "پەیوەندی",
  description:
    "پەیوەندی بە MG شۆڕوم — ژمارەی مۆبایل، ئیمەیڵ و ناونیشانی هەموو لقەکان لە هەولێر، سلێمانی و دهۆک.",
};

export default function ContactPage() {
  return <ContactView />;
}
