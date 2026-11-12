import type { Message, Store } from "./types";

const url = (
  process.env.SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  ""
).replace(/\/+$/, "");
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export function supabaseServerConfigured(): boolean {
  return Boolean(url && serviceKey);
}

function adminHeaders(extra?: Record<string, string>): HeadersInit {
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    ...extra,
  };
}

export async function pushSiteContent(store: Store): Promise<boolean> {
  if (!supabaseServerConfigured()) return false;
  const payload = {
    settings: store.settings,
    categories: store.categories,
    designs: store.designs.filter((design) => design.status === "published"),
  };
  try {
    const response = await fetch(`${url}/rest/v1/site_content`, {
      method: "POST",
      headers: adminHeaders({
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      }),
      body: JSON.stringify({
        id: "store",
        data: payload,
        updated_at: new Date().toISOString(),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      console.error("supabase content sync failed", response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error("supabase content sync error", error);
    return false;
  }
}

export async function uploadImageToSupabase(
  filename: string,
  buffer: Buffer,
  contentType: string,
): Promise<string | null> {
  if (!supabaseServerConfigured()) return null;
  try {
    const response = await fetch(
      `${url}/storage/v1/object/uploads/${encodeURIComponent(filename)}`,
      {
        method: "POST",
        headers: adminHeaders({
          "Content-Type": contentType,
          "x-upsert": "true",
        }),
        body: new Uint8Array(buffer),
        cache: "no-store",
        signal: AbortSignal.timeout(30000),
      },
    );
    if (!response.ok) {
      console.error("supabase upload failed", response.status);
      return null;
    }
    return `${url}/storage/v1/object/public/uploads/${filename}`;
  } catch (error) {
    console.error("supabase upload error", error);
    return null;
  }
}

type MessageRow = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  text: string;
  is_read: boolean;
  created_at: string;
};

function fromRow(row: MessageRow): Message {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email ?? "",
    text: row.text,
    createdAt: row.created_at,
    read: Boolean(row.is_read),
  };
}

export async function fetchRemoteMessages(): Promise<Message[]> {
  if (!supabaseServerConfigured()) return [];
  try {
    const response = await fetch(
      `${url}/rest/v1/messages?select=*&order=created_at.desc&limit=500`,
      { headers: adminHeaders(), cache: "no-store", signal: AbortSignal.timeout(4000) },
    );
    if (!response.ok) return [];
    const rows = (await response.json()) as MessageRow[];
    return Array.isArray(rows) ? rows.map(fromRow) : [];
  } catch {
    return [];
  }
}

export async function updateRemoteMessage(
  id: string,
  read: boolean,
): Promise<boolean> {
  if (!supabaseServerConfigured()) return false;
  try {
    const response = await fetch(
      `${url}/rest/v1/messages?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: adminHeaders({
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        }),
        body: JSON.stringify({ is_read: read }),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      },
    );
    return response.ok;
  } catch {
    return false;
  }
}

export async function deleteRemoteMessage(id: string): Promise<boolean> {
  if (!supabaseServerConfigured()) return false;
  try {
    const response = await fetch(
      `${url}/rest/v1/messages?id=eq.${encodeURIComponent(id)}`,
      { method: "DELETE", headers: adminHeaders(), cache: "no-store", signal: AbortSignal.timeout(8000) },
    );
    return response.ok;
  } catch {
    return false;
  }
}
