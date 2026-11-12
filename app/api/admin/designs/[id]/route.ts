import { NextResponse } from "next/server";
import { queueDesignTranslation } from "@/lib/background-translation";
import { requireApiAdmin } from "@/lib/auth";
import { cleanupUploads, nowIso, readStore, updateStore } from "@/lib/store";
import type { Design } from "@/lib/types";
import { parseDesignInput } from "@/lib/validation";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const denied = await requireApiAdmin();
  if (denied) return denied;

  const { id } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "داتای نادروست." }, { status: 400 });
  }

  try {
    const currentStore = await readStore();
    const index = currentStore.designs.findIndex((design) => design.id === id);
    if (index === -1) {
      return NextResponse.json(
        { error: "دیزاین نەدۆزرایەوە." },
        { status: 404 },
      );
    }
    const parsed = parseDesignInput(body, currentStore, id);
    if (parsed.error || !parsed.value) {
      return NextResponse.json(
        { error: parsed.error || "داتای نادروست." },
        { status: 400 },
      );
    }
    const updated: Design = {
      ...currentStore.designs[index],
      ...parsed.value,
      updatedAt: nowIso(),
    };
    await updateStore<void>((store) => {
      const storeIndex = store.designs.findIndex((design) => design.id === id);
      if (storeIndex !== -1) store.designs[storeIndex] = updated;
    });
    queueDesignTranslation(updated, currentStore.designs[index]);

    await cleanupUploads(await readStore());
    return NextResponse.json({ design: updated });
  } catch (error) {
    console.error("update design failed", error);
    return NextResponse.json(
      { error: "هەڵەیەکی ناوخۆیی ڕوویدا." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const denied = await requireApiAdmin();
  if (denied) return denied;

  const { id } = await params;

  try {
    const result = await updateStore<{ removed?: Design; error?: string }>(
      (store) => {
        const index = store.designs.findIndex((design) => design.id === id);
        if (index === -1) return { error: "دیزاین نەدۆزرایەوە." };
        const [removed] = store.designs.splice(index, 1);
        return { removed };
      },
    );

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }

    await cleanupUploads(await readStore());
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("delete design failed", error);
    return NextResponse.json(
      { error: "هەڵەیەکی ناوخۆیی ڕوویدا." },
      { status: 500 },
    );
  }
}
