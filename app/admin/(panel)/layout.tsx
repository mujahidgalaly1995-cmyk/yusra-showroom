import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import ToastHost from "@/components/admin/ToastHost";
import { isAuthed } from "@/lib/auth";
import { readStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAuthed())) redirect("/admin/login");
  const store = await readStore();

  return (
    <AdminShell
      brandName={store.settings.brandName}
      brandLatin={store.settings.brandLatin}
      logo={store.settings.logo}
      counts={{
        designs: store.designs.length,
        categories: store.categories.length,
        messages: store.messages.length,
        unread: store.messages.filter((message) => !message.read).length,
      }}
    >
      {children}
      <ToastHost />
    </AdminShell>
  );
}
