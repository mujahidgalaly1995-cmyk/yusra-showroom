import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { after } from "next/server";
import type { Store } from "./types";
import { pushSiteContent } from "./supabase-admin";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
export const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

type StoreQueue = { writes: Promise<unknown>; sync: Promise<unknown>; synced?: string };
const shared = globalThis as typeof globalThis & { showroomStoreQueue?: StoreQueue };
const queue = shared.showroomStoreQueue ??= {
  writes: Promise.resolve(),
  sync: Promise.resolve(),
};

function publicContent(store: Store): string {
  return JSON.stringify({
    settings: store.settings,
    categories: store.categories,
    designs: store.designs.filter((design) => design.status === "published"),
  });
}

function scheduleSync() {
  const schedule = () => {
    const run = async () => {
      const latest = await readStore();
      const content = publicContent(latest);
      if (content !== queue.synced && await pushSiteContent(latest)) queue.synced = content;
    };
    const next = queue.sync.then(run, run);
    queue.sync = next.catch(() => undefined);
    return next;
  };
  try {
    after(schedule);
  } catch {
    void schedule();
  }
}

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
    const before = JSON.stringify(store);
    const publicBefore = publicContent(store);
    const result = await mutator(store);
    if (JSON.stringify(store) !== before) {
      await writeStore(store);
      if (publicContent(store) !== publicBefore) scheduleSync();
    }
    return result;
  };
  const next = queue.writes.then(run, run);
  queue.writes = next.catch(() => undefined);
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
