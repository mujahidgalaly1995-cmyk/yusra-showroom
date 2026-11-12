import crypto from "node:crypto";
import { cookies } from "next/headers";
import { readStore } from "./store";

export const SESSION_COOKIE = "mg_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function secret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    "mg-showroom-local-secret"
  );
}

export function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ exp: Date.now() + MAX_AGE_SECONDS * 1000 }),
  ).toString("base64url");
  const signature = crypto
    .createHmac("sha256", secret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function verifyToken(token: string | undefined): boolean {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = crypto
    .createHmac("sha256", secret())
    .update(payload)
    .digest("base64url");
  if (!safeEqual(signature, expected)) return false;
  try {
    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { exp?: number };
    return typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

export async function isAuthed(): Promise<boolean> {
  const jar = await cookies();
  return verifyToken(jar.get(SESSION_COOKIE)?.value);
}

export async function verifyPassword(password: string): Promise<boolean> {
  if (typeof password !== "string" || password.length === 0) return false;
  const store = await readStore();
  const storedHash = store.meta?.adminPasswordHash;
  if (storedHash) return safeEqual(sha256(password), storedHash);
  const envPassword = process.env.ADMIN_PASSWORD;
  if (!envPassword) return false;
  return safeEqual(sha256(password), sha256(envPassword));
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    // The local launcher binds loopback HTTP and opts out explicitly.
    secure:
      process.env.NODE_ENV === "production" &&
      process.env.MG_DASHBOARD_LOCAL !== "1",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  };
}

export async function requireApiAdmin(): Promise<Response | null> {
  if (await isAuthed()) return null;
  return Response.json(
    { error: "دەستڕاگەیشتن قەدەغەیە. تکایە دووبارە بچۆ ژوورەوە." },
    { status: 401 },
  );
}
