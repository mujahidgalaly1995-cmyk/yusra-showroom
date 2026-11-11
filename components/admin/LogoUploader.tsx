"use client";

import { useRef, useState } from "react";
import { Trash, Upload } from "@/components/site/Icons";

export default function LogoUploader({
  value,
  onChange,
}: {
  value?: string;
  onChange: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const upload = async (files: FileList) => {
    const file = Array.from(files).find((item) =>
      item.type.startsWith("image/"),
    );
    if (!file) {
      setError("تەنها فایلی وێنە پەسەندە.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const form = new FormData();
      form.append("files", file);
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = (await response.json()) as {
        urls?: string[];
        error?: string;
      };
      if (!response.ok || !data.urls?.[0]) {
        setError(data.error || "بارکردنی لۆگۆ سەرکەوتوو نەبوو.");
        return;
      }
      onChange(data.urls[0]);
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="logo-uploader">
      <div className="logo-uploader__preview">
        {value ? (
          <img src={value} alt="لۆگۆی براند" />
        ) : (
          <span className="brand-mark latin">MG</span>
        )}
      </div>
      <div className="logo-uploader__body">
        <div className="logo-uploader__actions">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            <Upload size={15} />
            {busy ? "بارکردن…" : value ? "گۆڕینی لۆگۆ" : "بارکردنی لۆگۆ"}
          </button>
          {value && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => onChange("")}
            >
              <Trash size={15} />
              سڕینەوە
            </button>
          )}
        </div>
        <p className="field-hint">
          PNG یان WEBP بە پاشبنەمای شەفاف باشترینە. دوای بارکردن
          «پاشەکەوتکردن» دابگرە. لۆگۆ لە سەرەوە و ژێرەوەی ماڵپەڕ
          دەردەکەوێت — لە کۆمپیوتەر، تابلیت و مۆبایل.
        </p>
        {error && (
          <div className="notice notice--error" role="alert">
            {error}
          </div>
        )}
        <input
          ref={inputRef}
          className="logo-uploader__input"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          aria-label="بارکردنی لۆگۆ"
          onChange={(event) => {
            if (event.target.files?.length) upload(event.target.files);
          }}
          disabled={busy}
        />
      </div>
    </div>
  );
}
