import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  createToken,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/auth";

export const runtime = "nodejs";

type Attempt = { count: number; resetAt: number };
const attempts = new Map<string, Attempt>();
const LIMIT = 8;
const WINDOW = 10 * 60 * 1000;

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

function isLimited(ip: string): boolean {
  const entry = attempts.get(ip);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    attempts.delete(ip);
    return false;
  }
  return entry.count >= LIMIT;
}

function recordFailure(ip: string) {
  const entry = attempts.get(ip);
  if (!entry || Date.now() > entry.resetAt) {
    attempts.set(ip, { count: 1, resetAt: Date.now() + WINDOW });
    return;
  }
  entry.count += 1;
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (isLimited(ip)) {
    return NextResponse.json(
      { error: "هەوڵی زۆر شکستخواردوو. تکایە دوای ١٠ خولەک دووبارە هەوڵ بدە." },
      { status: 429 },
    );
  }

  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return NextResponse.json({ error: "داتای نادروست." }, { status: 400 });
  }

  if (!password || !(await verifyPassword(password))) {
    recordFailure(ip);
    return NextResponse.json(
      { error: "وشەی نهێنی هەڵەیە." },
      { status: 401 },
    );
  }

  attempts.delete(ip);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, createToken(), sessionCookieOptions());
  return response;
}
