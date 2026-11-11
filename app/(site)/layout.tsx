import { readStore } from "@/lib/store";
import SiteShell from "@/components/site/SiteShell";

export const dynamic = "force-dynamic";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = await readStore();

  return (
    <SiteShell
      initial={{
        settings: store.settings,
        categories: store.categories,
        designs: store.designs.filter((design) => design.status === "published"),
      }}
    >
      {children}
    </SiteShell>
  );
}
