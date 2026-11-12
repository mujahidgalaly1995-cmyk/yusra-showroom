import { NextResponse } from "next/server";
import { queueSettingsTranslation } from "@/lib/background-translation";
import { requireApiAdmin } from "@/lib/auth";
import { cleanupUploads, readStore, updateStore } from "@/lib/store";
import type { SiteSettings } from "@/lib/types";
import { parseSettings } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const denied = await requireApiAdmin();
  if (denied) return denied;
  const store = await readStore();
  return NextResponse.json({ settings: store.settings });
}

export async function PATCH(request: Request) {
  const denied = await requireApiAdmin();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "داتای نادروست." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "داتای نادروست." }, { status: 400 });
  }

  const result = await updateStore<{
    settings?: SiteSettings; previous?: SiteSettings; error?: string;
  }>((store) => {
    const parsed = parseSettings({ ...store.settings, ...body }, store.settings);
    if (parsed.error || !parsed.value) return { error: parsed.error || "داتای نادروست." };
    const previous = store.settings;
    store.settings = parsed.value;
    return { settings: parsed.value, previous };
  });

  if (result.error || !result.settings || !result.previous) {
    return NextResponse.json(
      { error: result.error || "پاشەکەوتکردن سەرکەوتوو نەبوو." },
      { status: 400 },
    );
  }

  queueSettingsTranslation(result.settings, result.previous);
  await cleanupUploads(await readStore());
  return NextResponse.json({ settings: result.settings });
}
