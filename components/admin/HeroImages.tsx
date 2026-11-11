"use client";

import { useRef, useState } from "react";
import { Plus, Trash, Upload } from "@/components/site/Icons";

export default function HeroImages({
  images,
  onChange,
}: {
  images: string[];
  onChange: (images: string[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const upload = async (files: FileList) => {
    const list = Array.from(files).filter((file) =>
      file.type.startsWith("image/"),
    );
    if (!list.length) return;
    if (images.length + list.length > 6) {
      setError("زۆرترین ٦ وێنە بۆ سەرەتای ماڵپەڕ.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const form = new FormData();
      list.forEach((file) => form.append("files", file));
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = (await response.json()) as { urls?: string[]; error?: string };
      if (!response.ok || !data.urls) {
        setError(data.error || "بارکردن سەرکەوتوو نەبوو.");
        return;
      }
      onChange([...images, ...data.urls]);
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="uploader">
      <div
        className="dropzone"
        style={{ minHeight: 110 }}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          if (event.dataTransfer.files.length) upload(event.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        aria-label="زیادکردنی وێنەی سەرەتا"
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <Upload size={22} />
        <strong>{busy ? "بارکردن…" : "وێنەی سەرەتای ماڵپەڕ زیاد بکە"}</strong>
        <span>٣ وێنە بۆ شێوەی سەرەکی باشترینە</span>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          onChange={(event) => {
            if (event.target.files?.length) upload(event.target.files);
          }}
          disabled={busy}
        />
      </div>
      {error && (
        <div className="notice notice--error" role="alert" style={{ marginTop: 10 }}>
          {error}
        </div>
      )}
      <div className="hero-images">
        {images.map((url, index) => (
          <div className="hero-image" key={`${url}-${index}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`وێنەی سەرەتای ${index + 1}`} />
            <button
              type="button"
              onClick={() => onChange(images.filter((_, i) => i !== index))}
              aria-label="سڕینەوەی وێنە"
            >
              <Trash size={14} />
            </button>
          </div>
        ))}
        {images.length < 6 && (
          <button
            type="button"
            className="hero-image"
            onClick={() => inputRef.current?.click()}
            aria-label="زیادکردنی وێنە"
            style={{
              display: "grid",
              placeItems: "center",
              color: "var(--muted)",
              border: "1.5px dashed var(--line-strong)",
              background: "var(--paper-2)",
            }}
          >
            <Plus size={22} />
          </button>
        )}
      </div>
    </div>
  );
}
