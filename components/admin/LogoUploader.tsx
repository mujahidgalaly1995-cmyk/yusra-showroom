"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Close, Trash, Upload, ZoomIn } from "@/components/site/Icons";

const OUT = 512;
const STAGE = 260;

type Pending = {
  url: string;
  width: number;
  height: number;
};

function fitScale(width: number, height: number): number {
  return Math.min(OUT / width, OUT / height);
}

function clampOffset(value: number, size: number): number {
  const limit = Math.abs(OUT - size) / 2;
  return Math.min(limit, Math.max(-limit, value));
}

export default function LogoUploader({
  value,
  onChange,
}: {
  value?: string;
  onChange: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const pendingRef = useRef<Pending | null>(null);
  const dragRef = useRef<{
    id: number;
    x: number;
    y: number;
    ox: number;
    oy: number;
  } | null>(null);

  const [pending, setPending] = useState<Pending | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  pendingRef.current = pending;

  const base = pending ? fitScale(pending.width, pending.height) : 1;
  const fillZoom = pending
    ? Math.max(pending.width, pending.height) /
      Math.min(pending.width, pending.height)
    : 1;
  const maxZoom = useMemo(
    () => Math.min(8, Math.max(2, fillZoom * 1.25)),
    [fillZoom],
  );

  useEffect(() => {
    return () => {
      if (pendingRef.current) URL.revokeObjectURL(pendingRef.current.url);
    };
  }, []);

  useEffect(() => {
    if (!pending) return;
    const canvas = canvasRef.current;
    const image = imageRef.current;
    if (!canvas || !image) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = STAGE * dpr;
    canvas.height = STAGE * dpr;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const perUnit = (STAGE * dpr) / OUT;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(perUnit, 0, 0, perUnit, 0, 0);

    const drawW = pending.width * base * zoom;
    const drawH = pending.height * base * zoom;
    const x = (OUT - drawW) / 2 + offset.x;
    const y = (OUT - drawH) / 2 + offset.y;
    ctx.drawImage(image, x, y, drawW, drawH);
  }, [pending, base, zoom, offset]);

  const select = (files: FileList) => {
    const file = Array.from(files).find((item) =>
      item.type.startsWith("image/"),
    );
    if (!file) {
      setError("تەنها فایلی وێنە پەسەندە.");
      return;
    }
    setError("");
    if (pending) URL.revokeObjectURL(pending.url);

    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      if (!image.naturalWidth || !image.naturalHeight) {
        URL.revokeObjectURL(url);
        setError("خوێندنەوەی وێنە سەرکەوتوو نەبوو.");
        return;
      }
      imageRef.current = image;
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setPending({
        url,
        width: image.naturalWidth,
        height: image.naturalHeight,
      });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      setError("خوێندنەوەی وێنە سەرکەوتوو نەبوو.");
    };
    image.src = url;

    if (inputRef.current) inputRef.current.value = "";
  };

  const applyZoom = (next: number) => {
    if (!pending) return;
    const value = Math.min(maxZoom, Math.max(1, next));
    setZoom(value);
    setOffset((prev) => {
      const drawW = pending.width * base * value;
      const drawH = pending.height * base * value;
      return {
        x: clampOffset(prev.x, drawW),
        y: clampOffset(prev.y, drawH),
      };
    });
  };

  const resetView = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const fillSquare = () => {
    applyZoom(fillZoom);
    setOffset({ x: 0, y: 0 });
  };

  const discard = () => {
    if (pendingRef.current) URL.revokeObjectURL(pendingRef.current.url);
    imageRef.current = null;
    setPending(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setError("");
  };

  const cancel = () => {
    if (busy) return;
    discard();
  };

  const confirm = async () => {
    if (!pending || !imageRef.current || busy) return;
    setBusy(true);
    setError("");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = OUT;
      canvas.height = OUT;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setError("دروستکردنی وێنە سەرکەوتوو نەبوو.");
        return;
      }

      const drawW = pending.width * base * zoom;
      const drawH = pending.height * base * zoom;
      ctx.drawImage(
        imageRef.current,
        (OUT - drawW) / 2 + offset.x,
        (OUT - drawH) / 2 + offset.y,
        drawW,
        drawH,
      );

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/png");
      });
      if (!blob) {
        setError("دروستکردنی وێنە سەرکەوتوو نەبوو.");
        return;
      }

      const form = new FormData();
      form.append(
        "files",
        new File([blob], `logo-${Date.now()}.png`, { type: "image/png" }),
      );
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

      const url = data.urls[0];
      discard();
      onChange(url);
    } catch {
      setError("پەیوەندی سەرکەوتوو نەبوو.");
    } finally {
      setBusy(false);
    }
  };

  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pending) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId || !pending) return;
    const ratio = OUT / STAGE;
    const drawW = pending.width * base * zoom;
    const drawH = pending.height * base * zoom;
    setOffset({
      x: clampOffset(drag.ox + (event.clientX - drag.x) * ratio, drawW),
      y: clampOffset(drag.oy + (event.clientY - drag.y) * ratio, drawH),
    });
  };

  const onPointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current?.id === event.pointerId) dragRef.current = null;
  };

  return (
    <div className="logo-uploader">
      {pending ? (
        <div className="logo-editor">
          <div className="logo-editor__stage">
            <canvas
              ref={canvasRef}
              className="logo-editor__canvas"
              role="img"
              aria-label="پێشبینینی لۆگۆ لەناو چوارگۆشە"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            />
          </div>

          <div className="logo-editor__controls">
            <div className="logo-editor__meta">
              <span>
                قیاسی وێنە: {pending.width}×{pending.height} px
              </span>
              <span>زووم: {Math.round(zoom * 100)}%</span>
            </div>

            <label className="logo-editor__zoom">
              <ZoomIn size={16} />
              <span className="sr-only">زووم</span>
              <input
                type="range"
                min={1}
                max={maxZoom}
                step={0.01}
                value={zoom}
                dir="ltr"
                aria-label="زوومی لۆگۆ"
                onChange={(event) => applyZoom(Number(event.target.value))}
                disabled={busy}
              />
            </label>

            <div className="logo-editor__presets">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={resetView}
                disabled={busy}
              >
                جێکردنی تەواو
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={fillSquare}
                disabled={busy}
              >
                پڕکردنی چوارگۆشە
              </button>
            </div>

            <div className="logo-editor__actions">
              <button
                type="button"
                className="btn btn--green btn--sm"
                onClick={confirm}
                disabled={busy}
              >
                <Check size={15} />
                {busy ? "بارکردن…" : "بەکارهێنانی ئەم لۆگۆ"}
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={cancel}
                disabled={busy}
              >
                <Close size={15} />
                پاشگەزبوونەوە
              </button>
            </div>

            <p className="field-hint">
              وێنەکە بکێشە بۆ دیاریکردنی شوێنەکەی. بە زووم قیاسەکەی ڕێک
              بخە — لۆگۆ هەرگیز لە چوارگۆشەکە دەرناچێت. بە PNG
              پاشەکەوت دەکرێت.
            </p>
          </div>
        </div>
      ) : (
        <>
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
                {value ? "گۆڕینی لۆگۆ" : "بارکردنی لۆگۆ"}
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
              دوای هەڵبژاردنی وێنە، قیاس و شوێنی لەناو چوارگۆشە دیاری
              بکە. PNG یان WEBP بە پاشبنەمای شەفاف باشترینە. دوای
              بارکردن «پاشەکەوتکردن» دابگرە.
            </p>
          </div>
        </>
      )}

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
          if (event.target.files?.length) select(event.target.files);
        }}
        disabled={busy}
      />
    </div>
  );
}
