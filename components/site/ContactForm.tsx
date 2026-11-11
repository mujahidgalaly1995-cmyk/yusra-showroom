"use client";

import { useState } from "react";
import { digitsOnly } from "@/lib/utils";
import type { StringKey } from "@/lib/i18n";
import { AlertCircle, CheckCircle, Send } from "./Icons";
import { useSiteData } from "./SiteDataProvider";

const STATIC_SITE = process.env.NEXT_PUBLIC_STATIC === "1";
const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(
  /\/+$/,
  "",
);
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const LIVE_BACKEND = Boolean(SUPABASE_URL && SUPABASE_KEY);

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export default function ContactForm({
  title = "نامەیەکمان بۆ بنێرە",
  subtitle = "لە ماوەی ٢٤ کاتژمێری کارکردندا وەڵامت دەدەینەوە.",
  whatsapp = "",
  email = "",
}: {
  title?: string;
  subtitle?: string;
  whatsapp?: string;
  email?: string;
}) {
  const { t } = useSiteData();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [error, setError] = useState<StringKey | null>(null);
  const [viaWhatsApp, setViaWhatsApp] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    setError(null);

    const name = clean(data.name, 80);
    const phone = clean(data.phone, 30);
    const mail = clean(data.email, 120);
    const text = clean(data.text, 2000);

    if (clean(data.website, 20)) {
      form.reset();
      setStatus("sent");
      return;
    }
    if (name.length < 2) {
      setStatus("error");
      setError("form.errName");
      return;
    }
    if (digitsOnly(phone).length < 7) {
      setStatus("error");
      setError("form.errPhone");
      return;
    }
    const emailInput = form.elements.namedItem("email") as HTMLInputElement;
    if (mail && !emailInput.validity.valid) {
      setStatus("error");
      setError("form.errEmail");
      return;
    }
    if (text.length < 10) {
      setStatus("error");
      setError("form.errMessageShort");
      return;
    }

    if (STATIC_SITE && LIVE_BACKEND) {
      try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/messages`, {
          method: "POST",
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify({
            name,
            phone,
            email: mail,
            text,
          }),
        });
        if (!response.ok) {
          throw new Error(t("form.errSend"));
        }
        form.reset();
        setViaWhatsApp(false);
        setStatus("sent");
      } catch {
        setStatus("error");
        setError("form.errSend");
      }
      return;
    }

    if (STATIC_SITE) {
      const body = [
        `${t("form.name")}: ${name}`,
        `${t("form.phone")}: ${phone}`,
        mail ? `${t("contact.email")}: ${mail}` : "",
        "",
        text,
      ]
        .filter((line) => line !== "")
        .join("\n");
      const number = whatsapp.replace(/[^\d]/g, "");
      if (number) {
        window.open(
          `https://wa.me/${number}?text=${encodeURIComponent(body)}`,
          "_blank",
          "noopener",
        );
      } else if (email) {
        window.location.href = `mailto:${email}?subject=${encodeURIComponent(
          t("form.mailSubject"),
        )}&body=${encodeURIComponent(body)}`;
      }
      setViaWhatsApp(true);
      setStatus("sent");
      return;
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email: mail, text }),
      });
      if (!response.ok) {
        throw new Error(t("form.errSend"));
      }
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
      setError("form.errSend");
    }
  }

  return (
    <div className="form-panel">
      <h2>{title}</h2>
      <p>{subtitle}</p>

      {status === "sent" && (
        <div className="notice notice--success" role="status">
          <CheckCircle size={18} />
          <span>
            {viaWhatsApp
              ? t("form.successViaWhatsApp")
              : t("form.success")}
          </span>
        </div>
      )}
      {status === "error" && (
        <div className="notice notice--error" role="alert">
          <AlertCircle size={18} />
          <span>{error ? t(error) : ""}</span>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="contact-name">
              {t("form.name")} <span className="required">*</span>
            </label>
            <input
              id="contact-name"
              name="name"
              className="input"
              required
              autoComplete="name"
              placeholder={t("form.namePlaceholder")}
              maxLength={80}
            />
          </div>
          <div className="field">
            <label htmlFor="contact-phone">
              {t("form.phone")} <span className="required">*</span>
            </label>
            <input
              id="contact-phone"
              name="phone"
              className="input"
              type="tel"
              inputMode="tel"
              required
              autoComplete="tel"
              placeholder="+964 7xx xxx xxxx"
              dir="ltr"
              maxLength={30}
            />
          </div>
          <div className="field field--full">
            <label htmlFor="contact-email">{t("form.emailOptional")}</label>
            <input
              id="contact-email"
              name="email"
              className="input"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              dir="ltr"
              maxLength={120}
            />
          </div>
          <div className="field field--full">
            <label htmlFor="contact-text">
              {t("form.message")} <span className="required">*</span>
            </label>
            <textarea
              id="contact-text"
              name="text"
              className="textarea"
              required
              minLength={10}
              maxLength={2000}
              placeholder={t("form.messagePlaceholder")}
            />
            <span className="field-hint">{t("form.hint")}</span>
          </div>
          <input
            className="form-honeypot"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />
        </div>

        <div className="form-foot">
          <span className="form-note">{t("form.note")}</span>
          <button
            type="submit"
            className="btn btn--green"
            disabled={status === "sending"}
          >
            <Send size={17} />
            {status === "sending" ? t("form.sending") : t("form.submit")}
          </button>
        </div>
      </form>
    </div>
  );
}
