import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getAllMessages } from "@/lib/messages";
import { updateStore } from "@/lib/store";
import {
  deleteRemoteMessage,
  updateRemoteMessage,
} from "@/lib/supabase-admin";
import type { Message } from "@/lib/types";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const denied = await requireApiAdmin();
  if (denied) return denied;

  const { id } = await params;
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  const read = body.read === undefined ? true : Boolean(body.read);
  const remote = await updateRemoteMessage(id, read);

  const result = await updateStore<{ message?: Message; error?: string }>(
    (store) => {
      const message = store.messages.find((item) => item.id === id);
      if (!message) return { error: "نامە نەدۆزرایەوە." };
      message.read = read;
      return { message };
    },
  );

  if (result.error || !result.message) {
    if (remote) {
      const found = (await getAllMessages()).find((item) => item.id === id);
      if (found) return NextResponse.json({ message: found });
    }
    return NextResponse.json(
      { error: result.error || "نوێکردنەوە سەرکەوتوو نەبوو." },
      { status: 404 },
    );
  }
  return NextResponse.json({ message: result.message });
}

export async function DELETE(_request: Request, { params }: Params) {
  const denied = await requireApiAdmin();
  if (denied) return denied;

  const { id } = await params;
  const remote = await deleteRemoteMessage(id);

  const result = await updateStore<{ error?: string }>((store) => {
    const index = store.messages.findIndex((item) => item.id === id);
    if (index === -1) return { error: "نامە نەدۆزرایەوە." };
    store.messages.splice(index, 1);
    return {};
  });

  if (result.error) {
    if (remote) return NextResponse.json({ ok: true });
    return NextResponse.json({ error: result.error }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
