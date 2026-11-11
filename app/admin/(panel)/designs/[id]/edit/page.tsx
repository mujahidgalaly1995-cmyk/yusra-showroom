import { notFound } from "next/navigation";
import DesignForm from "@/components/admin/DesignForm";
import { readStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = { title: "دەستکاریکردنی دیزاین" };

export default async function EditDesignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const store = await readStore();
  const design = store.designs.find((item) => item.id === id);
  if (!design) notFound();

  return <DesignForm categories={store.categories} design={design} />;
}
