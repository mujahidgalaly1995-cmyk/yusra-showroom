import MessagesManager from "@/components/admin/MessagesManager";
import { getAllMessages } from "@/lib/messages";

export const dynamic = "force-dynamic";

export const metadata = { title: "نامەکان" };

export default async function AdminMessagesPage() {
  const messages = await getAllMessages();
  return <MessagesManager initialMessages={messages} />;
}
