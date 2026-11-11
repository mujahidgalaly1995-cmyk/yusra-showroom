import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type { Store } from "./types";
import { pushSiteContent } from "./supabase-admin";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
export const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

let chain: Promise<unknown> = Promise.resolve();

export async function readStore(): Promise<Store> {
  const raw = await fs.readFile(STORE_PATH, "utf8");
  return JSON.parse(raw) as Store;
}

async function writeStore(store: Store): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${STORE_PATH}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(store, null, 2), "utf8");
  await fs.rename(tmp, STORE_PATH);
}

export function updateStore<T>(
  mutator: (store: Store) => T | Promise<T>,
): Promise<T> {
  const run = async () => {
    const store = await readStore();
    const result = await mutator(store);
    await writeStore(store);
    await pushSiteContent(store);
    return result;
  };
  const next = chain.then(run, run);
  chain = next.catch(() => undefined);
  return next;
}

export function newId(): string {
  return crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export async function ensureUploadDir(): Promise<void> {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

/** Deletes files inside /public/uploads that are no longer referenced anywhere. */
export async function cleanupUploads(store: Store): Promise<void> {
  try {
    const referenced = new Set<string>();
    const add = (url: string) => {
      if (typeof url === "string" && url.startsWith("/uploads/")) {
        referenced.add(path.basename(url));
      }
    };
    for (const design of store.designs) {
      add(design.cover);
      for (const image of design.images) add(image.url);
    }
    for (const url of store.settings.heroImages) add(url);

    const files = await fs.readdir(UPLOAD_DIR);
    await Promise.all(
      files
        .filter((file) => !referenced.has(file))
        .map(async (file) => {
          try {
            await fs.rm(path.join(UPLOAD_DIR, file), { force: true });
          } catch {
            // ignore individual file errors
          }
        }),
    );
  } catch {
    // cleanup must never break a request
  }
}
