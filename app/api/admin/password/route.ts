import { NextResponse } from "next/server";
import { requireApiAdmin, sha256, verifyPassword } from "@/lib/auth";
import { updateStore } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const denied = await requireApiAdmin();
  if (denied) return denied;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "داتای نادروست." }, { status: 400 });
  }

  const current =
    typeof body.currentPassword === "string" ? body.currentPassword : "";
  const next =
    typeof body.newPassword === "string" ? body.newPassword.trim() : "";

  if (!(await verifyPassword(current))) {
    return NextResponse.json(
      { error: "وشەی نهێنی ئێستا هەڵەیە." },
      { status: 400 },
    );
  }
  if (next.length < 8) {
    return NextResponse.json(
      { error: "وشەی نهێنی نوێ دەبێت لانیکەم ٨ پیت بێت." },
      { status: 400 },
    );
  }
  if (next === current) {
    return NextResponse.json(
      { error: "وشەی نهێنی نوێ جیاواز بێت." },
      { status: 400 },
    );
  }

  await updateStore((store) => {
    store.meta.adminPasswordHash = sha256(next);
  });

  return NextResponse.json({ ok: true });
}
