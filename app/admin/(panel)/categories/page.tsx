import CategoryManager from "@/components/admin/CategoryManager";
import { readStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = { title: "پۆلەکان" };

export default async function AdminCategoriesPage() {
  const store = await readStore();
  const counts: Record<string, number> = {};
  for (const design of store.designs) {
    counts[design.categoryId] = (counts[design.categoryId] || 0) + 1;
  }

  return (
    <CategoryManager initialCategories={store.categories} counts={counts} />
  );
}
