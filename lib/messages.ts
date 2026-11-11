import { readStore } from "./store";
import { fetchRemoteMessages } from "./supabase-admin";
import type { Message } from "./types";

export async function getAllMessages(): Promise<Message[]> {
  const store = await readStore();
  const remote = await fetchRemoteMessages();
  const byId = new Map<string, Message>();
  for (const message of store.messages) byId.set(message.id, message);
  for (const message of remote) byId.set(message.id, message);
  return [...byId.values()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}
