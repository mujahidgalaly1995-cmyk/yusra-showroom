import ContentForm from "@/components/admin/ContentForm";
import { readStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = { title: "ناوەڕۆک" };

export default async function AdminContentPage() {
  const store = await readStore();
  return <ContentForm settings={store.settings} />;
}
