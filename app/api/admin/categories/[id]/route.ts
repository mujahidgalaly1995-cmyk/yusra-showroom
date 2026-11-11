import { NextResponse } from "next/server";
import { translateCategoryName } from "@/lib/auto-translate";
import { requireApiAdmin } from "@/lib/auth";
import { updateStore } from "@/lib/store";
import type { Category } from "@/lib/types";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const denied = await requireApiAdmin();
  if (denied) return denied;

  const { id } = await params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "داتای نادروست." }, { status: 400 });
  }

  const result = await updateStore<{
    category?: Category;
    previousName?: string;
    error?: string;
  }>((store) => {
    const category = store.categories.find((item) => item.id === id);
    if (!category) return { error: "پۆل نەدۆزرایەوە." };
    let previousName: string | undefined;
    if (typeof body.name === "string" && body.name.trim().length >= 2) {
      previousName = category.name;
      category.name = body.name.trim().slice(0, 60);
    }
    if (typeof body.order === "number" && Number.isFinite(body.order)) {
      category.order = body.order;
    }
    return { category, previousName };
  });

  if (!result.error && result.category) {
    const nextName =
      typeof body.name === "string" && body.name.trim().length >= 2
        ? result.category.name
        : undefined;
    await translateCategoryName(
      result.category,
      nextName,
      result.previousName,
    );
    if (result.category.nameAr || result.category.nameEn) {
      await updateStore<void>((store) => {
        const index = store.categories.findIndex(
          (item) => item.id === result.category!.id,
        );
        if (index !== -1) store.categories[index] = result.category!;
      });
    }
  }

  if (result.error || !result.category) {
    return NextResponse.json(
      { error: result.error || "نوێکردنەوە سەرکەوتوو نەبوو." },
      { status: 404 },
    );
  }
  return NextResponse.json({ category: result.category });
}

export async function DELETE(_request: Request, { params }: Params) {
  const denied = await requireApiAdmin();
  if (denied) return denied;

  const { id } = await params;

  const result = await updateStore<{ error?: string }>((store) => {
    const index = store.categories.findIndex((item) => item.id === id);
    if (index === -1) return { error: "پۆل نەدۆزرایەوە." };
    if (store.designs.some((design) => design.categoryId === id)) {
      return { error: "ئەم پۆلە دیزاینی تێدایە، سەرەتا دیزاینەکان بگۆڕە." };
    }
    store.categories.splice(index, 1);
    return {};
  });

  if (result.error) {
    return NextResponse.json(
      { error: result.error },
      { status: result.error === "پۆل نەدۆزرایەوە." ? 404 : 400 },
    );
  }
  return NextResponse.json({ ok: true });
}
