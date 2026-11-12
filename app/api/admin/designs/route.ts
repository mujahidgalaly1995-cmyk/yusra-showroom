import { NextResponse } from "next/server";
import { queueDesignTranslation } from "@/lib/background-translation";
import { requireApiAdmin } from "@/lib/auth";
import { newId, nowIso, readStore, updateStore } from "@/lib/store";
import type { Design } from "@/lib/types";
import { parseDesignInput } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const denied = await requireApiAdmin();
  if (denied) return denied;
  const store = await readStore();
  return NextResponse.json({
    designs: store.designs,
    categories: store.categories,
  });
}

export async function POST(request: Request) {
  const denied = await requireApiAdmin();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "داتای نادروست." }, { status: 400 });
  }

  try {
    const currentStore = await readStore();
    const parsed = parseDesignInput(body, currentStore);
    if (parsed.error || !parsed.value) {
      return NextResponse.json(
        { error: parsed.error || "داتای نادروست." },
        { status: 400 },
      );
    }
    const now = nowIso();
    const design: Design = {
      id: newId(),
      ...parsed.value,
      createdAt: now,
      updatedAt: now,
    };
    await updateStore<void>((store) => {
      store.designs.unshift(design);
    });
    queueDesignTranslation(design);
    return NextResponse.json({ design }, { status: 201 });
  } catch (error) {
    console.error("create design failed", error);
    return NextResponse.json(
      { error: "هەڵەیەکی ناوخۆیی ڕوویدا." },
      { status: 500 },
    );
  }
}
