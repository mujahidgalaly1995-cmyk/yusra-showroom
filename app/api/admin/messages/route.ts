import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getAllMessages } from "@/lib/messages";

export const runtime = "nodejs";

export async function GET() {
  const denied = await requireApiAdmin();
  if (denied) return denied;
  return NextResponse.json({ messages: await getAllMessages() });
}
