import type { Metadata } from "next";
import AboutView from "@/components/site/views/AboutView";

export const metadata: Metadata = {
  title: "دەربارەی ئێمە",
  description:
    "چیرۆکی MG شۆڕوم — تیمێکی دیزاینی ناوەوە کە بە وردەکاری و مینیمالیزم شوێنەکان دەگۆڕێت.",
};

export default function AboutPage() {
  return <AboutView />;
}
