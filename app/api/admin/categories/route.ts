import { NextResponse } from "next/server";
import { queueCategoryTranslation } from "@/lib/background-translation";
import { requireApiAdmin } from "@/lib/auth";
import { newId, readStore, updateStore } from "@/lib/store";
import type { Category } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const denied = await requireApiAdmin();
  if (denied) return denied;
  const store = await readStore();
  return NextResponse.json({ categories: store.categories });
}

export async function POST(request: Request) {
  const denied = await requireApiAdmin();
  if (denied) return denied;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "داتای نادروست." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 60) : "";
  if (name.length < 2) {
    return NextResponse.json(
      { error: "ناوی پۆل پێویستە." },
      { status: 400 },
    );
  }

  const result = await updateStore<{ category?: Category; error?: string }>(
    (store) => {
      if (
        store.categories.some(
          (category) => category.name.toLowerCase() === name.toLowerCase(),
        )
      ) {
        return { error: "ئەم پۆلە پێشتر هەیە." };
      }
      const category: Category = {
        id: newId(),
        name,
        order:
          store.categories.reduce(
            (max, item) => Math.max(max, item.order),
            0,
          ) + 1,
      };
      store.categories.push(category);
      return { category };
    },
  );

  if (!result.error && result.category) {
    queueCategoryTranslation(result.category);
  }

  if (result.error || !result.category) {
    return NextResponse.json(
      { error: result.error || "زیادکردن سەرکەوتوو نەبوو." },
      { status: 400 },
    );
  }
  return NextResponse.json({ category: result.category }, { status: 201 });
}
