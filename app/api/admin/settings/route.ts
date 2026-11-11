import { NextResponse } from "next/server";
import { translateSettings } from "@/lib/auto-translate";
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

  const currentStore = await readStore();
  const parsed = parseSettings(body, currentStore.settings);
  if (parsed.error || !parsed.value) {
    return NextResponse.json(
      { error: parsed.error || "داتای نادروست." },
      { status: 400 },
    );
  }

  const nextSettings = parsed.value;
  await translateSettings(nextSettings, currentStore.settings);

  const result = await updateStore<{ settings?: SiteSettings; error?: string }>(
    (store) => {
      store.settings = nextSettings;
      return { settings: nextSettings };
    },
  );

  if (result.error || !result.settings) {
    return NextResponse.json(
      { error: result.error || "پاشەکەوتکردن سەرکەوتوو نەبوو." },
      { status: 400 },
    );
  }

  await cleanupUploads(await readStore());
  return NextResponse.json({ settings: result.settings });
}
