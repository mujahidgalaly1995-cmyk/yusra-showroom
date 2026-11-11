"use client";

import { useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  Star,
  Trash,
  Upload,
} from "@/components/site/Icons";
import type { DesignImage } from "@/lib/types";

type Props = {
  images: DesignImage[];
  cover: string;
  onChange: (images: DesignImage[]) => void;
  onCoverChange: (cover: string) => void;
};

const MAX_FILES = 30;

export default function ImageUploader({
  images,
  cover,
  onChange,
  onCoverChange,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const upload = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((file) =>
      file.type.startsWith("image/"),
    );
    if (list.length === 0) {
      setError("تەنها فایلی وێنە پەسەندە.");
      return;
    }
    if (images.length + list.length > MAX_FILES) {
      setError(`زۆرترین ${MAX_FILES} وێنە بۆ هەر دیزاینێک.`);
      return;
    }
    setError("");
    setBusy(true);
    try {
      const form = new FormData();
      list.slice(0, MAX_FILES).forEach((file) => form.append("files", file));
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = (await response.json()) as { urls?: string[]; error?: string };
      if (!response.ok || !data.urls) {
        setError(data.error || "بارکردنی وێنە سەرکەوتوو نەبوو.");
        return;
      }
      const added: DesignImage[] = data.urls.map((url) => ({
        id: crypto.randomUUID(),
        url,
      }));
      const next = [...images, ...added];
      onChange(next);
      if (!cover && next[0]) onCoverChange(next[0].url);
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو. تکایە دووبارە هەوڵ بدە.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const remove = (id: string) => {
    const next = images.filter((image) => image.id !== id);
    onChange(next);
    const removed = images.find((image) => image.id === id);
    if (removed && removed.url === cover) {
      onCoverChange(next[0]?.url || "");
    }
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const caption = (id: string, value: string) => {
    onChange(
      images.map((image) =>
        image.id === id ? { ...image, caption: value } : image,
      ),
    );
  };

  return (
    <div className="uploader">
      <div
        className={`dropzone${drag ? " is-drag" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDrag(false);
          if (event.dataTransfer.files.length) upload(event.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        aria-label="بارکردنی وێنەکان"
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <Upload size={26} />
        <strong>{busy ? "وێنەکان بارکردن…" : "وێنەکان لێرە دابنێ یان کلیک بکە"}</strong>
        <span>JPG، PNG، WebP یان AVIF — هەر یەکێک تا ٢٥MB</span>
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

      <div className="upload-grid">
        {images.length === 0 && (
          <div className="upload-empty">
            <ImageIcon size={20} style={{ verticalAlign: "-4px" }} /> هێشتا وێنە
            زیاد نەکراوە.
          </div>
        )}
        {images.map((image, index) => (
          <div className="upload-item" key={image.id}>
            <div className="upload-item__media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt={image.caption || `وێنەی ${index + 1}`} />
              {image.url === cover && (
                <span className="upload-item__cover">بەرگ</span>
              )}
              <span className="upload-item__index">{index + 1}</span>
            </div>
            <div className="upload-item__tools">
              <button
                type="button"
                className="mini-btn"
                onClick={() => onCoverChange(image.url)}
                disabled={image.url === cover}
                aria-label="کردنە بەرگی دیزاین"
                title="کردنە بەرگ"
              >
                <Star size={15} />
              </button>
              <button
                type="button"
                className="mini-btn"
                onClick={() => move(index, -1)}
                disabled={index === 0}
                aria-label="جووڵاندن بۆ پێشەوە"
                title="بۆ پێشەوە"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                className="mini-btn"
                onClick={() => move(index, 1)}
                disabled={index === images.length - 1}
                aria-label="جووڵاندن بۆ دواوە"
                title="بۆ دواوە"
              >
                <ChevronRight size={15} />
              </button>
              <button
                type="button"
                className="mini-btn mini-btn--danger"
                onClick={() => remove(image.id)}
                aria-label="سڕینەوەی وێنە"
                title="سڕینەوە"
                style={{ marginInlineStart: "auto" }}
              >
                <Trash size={15} />
              </button>
            </div>
            <div className="upload-item__caption">
              <input
                value={image.caption || ""}
                onChange={(event) => caption(image.id, event.target.value)}
                placeholder="شرۆڤەی وێنە (ئارەزوومەندانە)"
                aria-label={`شرۆڤەی وێنەی ${index + 1}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
