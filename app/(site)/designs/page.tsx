import type { Metadata } from "next";
import DesignsView from "@/components/site/views/DesignsView";

export const metadata: Metadata = {
  title: "هەموو دیزاینەکان",
  description:
    "پۆرتفۆلیۆی تەواوی دیزاینەکانی MG شۆڕوم — هۆڵ، چێشتخانە، ژووری نووستن، ئۆفیس و ڤێلا.",
};

export default function DesignsPage() {
  return <DesignsView />;
}
