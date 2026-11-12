import { readStore } from "./store";
import { fetchRemoteMessages } from "./supabase-admin";
import type { Message } from "./types";

export async function getAllMessages(local?: Message[]): Promise<Message[]> {
  const [messages, remote] = await Promise.all([
    local ?? readStore().then((store) => store.messages),
    fetchRemoteMessages(),
  ]);
  const byId = new Map<string, Message>();
  for (const message of messages) byId.set(message.id, message);
  for (const message of remote) byId.set(message.id, message);
  return [...byId.values()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}
