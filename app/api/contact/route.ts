import { NextResponse } from "next/server";
import { newId, nowIso, updateStore } from "@/lib/store";
import { digitsOnly } from "@/lib/utils";

export const runtime = "nodejs";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "داواکاریی زۆر نێردراوە. تکایە چەند خولەکێک دواتر هەوڵ بدە." },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "داتای نادروست." }, { status: 400 });
  }

  if (clean(body.website, 20)) {
    return NextResponse.json({ ok: true });
  }

  const name = clean(body.name, 80);
  const phone = clean(body.phone, 30);
  const email = clean(body.email, 120);
  const text = clean(body.text, 2000);

  if (name.length < 2) {
    return NextResponse.json(
      { error: "تکایە ناوی خۆت بنووسە." },
      { status: 400 },
    );
  }
  if (digitsOnly(phone).length < 7) {
    return NextResponse.json(
      { error: "تکایە ژمارەیەکی تەلەفۆنی دروست بنووسە." },
      { status: 400 },
    );
  }
  if (text.length < 5) {
    return NextResponse.json(
      { error: "تکایە نامەکەت بنووسە." },
      { status: 400 },
    );
  }

  await updateStore((store) => {
    store.messages.unshift({
      id: newId(),
      name,
      phone,
      email,
      text,
      createdAt: nowIso(),
      read: false,
    });
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
