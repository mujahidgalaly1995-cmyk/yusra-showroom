import type { Metadata } from "next";
import DesignDetailView from "@/components/site/views/DesignDetailView";
import { readStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const store = await readStore();
  const design = store.designs.find(
    (item) => item.slug === slug || item.id === slug,
  );
  if (!design || design.status !== "published") {
    return { title: "دیزاین نەدۆزرایەوە" };
  }
  return {
    title: design.title,
    description: design.summary,
    openGraph: {
      title: design.title,
      description: design.summary,
      images: [{ url: design.cover }],
    },
  };
}

export default async function DesignDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <DesignDetailView slug={slug} />;
}
