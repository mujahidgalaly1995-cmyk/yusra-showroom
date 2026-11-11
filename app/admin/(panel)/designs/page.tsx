import DesignsManager from "@/components/admin/DesignsManager";
import { readStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = { title: "دیزاینەکان" };

export default async function AdminDesignsPage() {
  const store = await readStore();
  return (
    <DesignsManager
      initialDesigns={store.designs}
      categories={store.categories}
    />
  );
}
