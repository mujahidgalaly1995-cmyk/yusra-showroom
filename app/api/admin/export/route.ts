import { requireApiAdmin } from "@/lib/auth";
import { readStore } from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  const denied = await requireApiAdmin();
  if (denied) return denied;

  const store = await readStore();
  const { meta: _meta, ...data } = store;
  const stamp = new Date().toISOString().slice(0, 10);

  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="mg-showroom-backup-${stamp}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
