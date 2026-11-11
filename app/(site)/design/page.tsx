import type { Metadata } from "next";
import DesignQueryView from "@/components/site/views/DesignQueryView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "دیزاین",
  description: "وردەکاری دیزاینەکانی MG شۆڕوم.",
};

export default function DesignQueryPage() {
  return <DesignQueryView />;
}
