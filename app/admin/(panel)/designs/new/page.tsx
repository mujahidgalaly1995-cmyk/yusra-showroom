import Link from "next/link";
import DesignForm from "@/components/admin/DesignForm";
import { ImageIcon } from "@/components/site/Icons";
import { readStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = { title: "دیزاینی نوێ" };

export default async function NewDesignPage() {
  const store = await readStore();

  if (store.categories.length === 0) {
    return (
      <div className="empty-state" style={{ padding: "60px 20px", background: "#fff", border: "1px solid var(--line)", borderRadius: 18 }}>
        <ImageIcon size={26} />
        <h3>سەرەتا پۆلێک دروست بکە</h3>
        <p>پێش زیادکردنی دیزاین، پێویستە لانیکەم یەک پۆل هەبێت.</p>
        <Link href="/admin/categories" className="btn btn--green btn--sm">
          بەڕێوەبردنی پۆلەکان
        </Link>
      </div>
    );
  }

  return <DesignForm categories={store.categories} />;
}
