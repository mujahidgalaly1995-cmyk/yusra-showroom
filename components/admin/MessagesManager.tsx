"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Mail,
  MessageSquare,
  Phone,
  Trash,
  WhatsApp,
} from "@/components/site/Icons";
import type { Message } from "@/lib/types";
import { digitsOnly, formatDateTime } from "@/lib/utils";
import { showSaveToast } from "./ToastHost";

type Props = { initialMessages: Message[] };

export default function MessagesManager({ initialMessages }: Props) {
  const router = useRouter();
  const [messages, setMessages] = useState(initialMessages);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  const refresh = () => {
    setRefreshing(true);
    router.refresh();
    window.setTimeout(() => setRefreshing(false), 900);
  };

  const visible = useMemo(
    () => messages.filter((message) => (filter === "unread" ? !message.read : true)),
    [messages, filter],
  );
  const unread = messages.filter((message) => !message.read).length;

  const toggleRead = async (message: Message) => {
    setBusyId(message.id);
    setError("");
    try {
      const response = await fetch(`/api/admin/messages/${message.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: !message.read }),
      });
      const data = (await response.json()) as { message?: Message; error?: string };
      if (!response.ok || !data.message) {
        setError(data.error || "نوێکردنەوە سەرکەوتوو نەبوو.");
        return;
      }
      setMessages((items) =>
        items.map((item) => (item.id === message.id ? data.message! : item)),
      );
      showSaveToast(
        message.read ? "نامەکە بە نەخوێندراوە نیشاندرا." : "نامەکە بە خوێندراوە نیشاندرا.",
      );
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو.");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string) => {
    setBusyId(id);
    setError("");
    try {
      const response = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "سڕینەوە سەرکەوتوو نەبوو.");
        return;
      }
      setMessages((items) => items.filter((item) => item.id !== id));
      setConfirmId(null);
      showSaveToast("نامەکە سڕایەوە.");
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>نامەکان</h1>
          <p>
            {messages.length} نامە — {unread} نەخوێندراوە.
          </p>
        </div>
        <div className="admin-head__actions">
          <button
            type="button"
            className="btn btn--sm btn--ghost"
            onClick={refresh}
            disabled={refreshing}
          >
            {refreshing ? "دەنوێنرێت..." : "نوێکردنەوە"}
          </button>
          <button
            type="button"
            className={`btn btn--sm ${filter === "all" ? "btn--dark" : "btn--ghost"}`}
            onClick={() => setFilter("all")}
          >
            هەموو ({messages.length})
          </button>
          <button
            type="button"
            className={`btn btn--sm ${filter === "unread" ? "btn--dark" : "btn--ghost"}`}
            onClick={() => setFilter("unread")}
          >
            نەخوێندراوە ({unread})
          </button>
        </div>
      </div>

      {error && (
        <div className="notice notice--error" role="alert" style={{ marginBottom: 14 }}>
          {error}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="empty-state" style={{ padding: "60px 20px", background: "#fff", border: "1px solid var(--line)", borderRadius: 18 }}>
          <MessageSquare size={26} />
          <h3>هیچ نامەیەک نییە</h3>
          <p>نامەکانی فۆرمی پەیوەندی لێرە دەردەکەون.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {visible.map((message) => (
            <article
              key={message.id}
              className={`message-card${message.read ? "" : " is-unread"}`}
            >
              <div className="message-card__head">
                <div>
                  <strong>{message.name}</strong>
                  <div className="message-card__meta">
                    <a href={`tel:${digitsOnly(message.phone)}`}>
                      <Phone size={13} style={{ verticalAlign: "-2px" }} />{" "}
                      <span dir="ltr">{message.phone}</span>
                    </a>
                    {message.email && (
                      <a href={`mailto:${message.email}`}>
                        <Mail size={13} style={{ verticalAlign: "-2px" }} />{" "}
                        <span dir="ltr">{message.email}</span>
                      </a>
                    )}
                    <a
                      href={`https://wa.me/${digitsOnly(message.phone).replace(/^00/, "")}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <WhatsApp size={13} style={{ verticalAlign: "-2px" }} /> واتساپ
                    </a>
                  </div>
                </div>
                {!message.read && <span className="badge badge--green">نوێ</span>}
              </div>
              <p>{message.text}</p>
              <div className="message-card__foot">
                <span className="message-card__time" dir="ltr">
                  {formatDateTime(message.createdAt)}
                </span>
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => toggleRead(message)}
                    disabled={busyId === message.id}
                  >
                    <Check size={14} />
                    {message.read ? "وەک نەخوێندراوە" : "خوێندراوە"}
                  </button>
                  {confirmId === message.id ? (
                    <span className="confirm-inline">
                      <button
                        type="button"
                        className="btn btn--sm"
                        style={{ background: "var(--danger)", color: "#fff", borderColor: "var(--danger)" }}
                        onClick={() => remove(message.id)}
                        disabled={busyId === message.id}
                      >
                        دڵنیام
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => setConfirmId(null)}
                        aria-label="پاشگەزبوونەوە"
                      >
                        ×
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setConfirmId(message.id)}
                      aria-label={`سڕینەوەی نامەی ${message.name}`}
                      title="سڕینەوە"
                    >
                      <Trash size={16} />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
