import PasswordForm from "@/components/admin/PasswordForm";
import SettingsForm from "@/components/admin/SettingsForm";
import { Download, Shield } from "@/components/site/Icons";
import { readStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = { title: "ڕێکخستن" };

export default async function AdminSettingsPage() {
  const store = await readStore();

  return (
    <>
      <SettingsForm initial={store.settings} />
      <PasswordForm />
      <div className="admin-form-card" style={{ marginTop: 16 }}>
        <h2>پاڵپشتی (Backup)</h2>
        <p className="sub">
          داتاکانی ماڵپەڕ (دیزاینەکان، پۆلەکان، نامەکان، ڕێکخستن) وەک فایلی JSON
          داگرە.
        </p>
        <a href="/api/admin/export" className="btn btn--ghost">
          <Download size={16} />
          داگرتنی پاڵپشتی JSON
        </a>
        <p className="field-hint" style={{ marginTop: 12 }}>
          <Shield size={13} style={{ verticalAlign: "-2px" }} /> وشەی نهێنی
          هەرگیز لە پاڵپشتییەکەدا ناخرێتەوە.
        </p>
      </div>
    </>
  );
}
