import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getAllMessages } from "@/lib/messages";

export const runtime = "nodejs";

export async function GET() {
  const denied = await requireApiAdmin();
  if (denied) return denied;
  const messages = await getAllMessages();
  const unread = messages.filter((message) => !message.read);
  const latest = unread[0];
  return NextResponse.json({
    total: messages.length,
    unread: unread.length,
    latest: latest
      ? { id: latest.id, name: latest.name, createdAt: latest.createdAt }
      : null,
  });
}
