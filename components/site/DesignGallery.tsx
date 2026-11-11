"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fill } from "@/lib/i18n";
import type { Design, DesignImage } from "@/lib/types";
import {
  ChevronLeft,
  ChevronRight,
  Close,
  ZoomIn,
} from "./Icons";
import { useSiteData } from "./SiteDataProvider";

export default function DesignGallery({ design }: { design: Design }) {
  const { t } = useSiteData();
  const images: DesignImage[] =
    design.images.length > 0
      ? design.images
      : [{ id: "cover", url: design.cover, caption: design.title }];

  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const lastActiveRef = useRef<Element | null>(null);

  const openAt = (i: number) => {
    lastActiveRef.current = document.activeElement;
    setIndex(i);
  };

  const close = useCallback(() => {
    setIndex(null);
    window.requestAnimationFrame(() => {
      if (lastActiveRef.current instanceof HTMLElement) {
        lastActiveRef.current.focus();
      }
    });
  }, []);

  const step = useCallback(
    (direction: 1 | -1) => {
      setIndex((current) => {
        if (current === null) return current;
        return (current + direction + images.length) % images.length;
      });
    },
    [images.length],
  );

  useEffect(() => {
    if (index === null) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(1);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(-1);
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const activeEl = document.activeElement;
        if (event.shiftKey && activeEl === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && activeEl === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [index, close, step]);

  const current = index !== null ? images[index] : null;

  return (
    <>
      <div className="detail-gallery-head">
        <div>
          <h2>{t("detail.galleryTitle")}</h2>
          <span>{fill(t("detail.galleryHint"), { n: images.length })}</span>
        </div>
      </div>

      <div className="shot-grid">
        {images.map((image, i) => (
          <figure className="shot" key={image.id || `${image.url}-${i}`}>
            <img
              src={image.url}
              alt={
                image.caption ||
                `${design.title} — ${fill(t("gallery.imageAlt"), { n: i + 1 })}`
              }
              loading={i < 2 ? "eager" : "lazy"}
            />
            <button
              type="button"
              className="shot-open"
              onClick={() => openAt(i)}
              aria-label={fill(t("gallery.openImage"), { n: i + 1 })}
            >
              <span className="shot-open__icon">
                <ZoomIn size={19} />
              </span>
            </button>
            {image.caption && <figcaption>{image.caption}</figcaption>}
          </figure>
        ))}
      </div>

      {current && index !== null && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={fill(t("gallery.lightboxLabel"), { title: design.title })}
          ref={dialogRef}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div className="lightbox__top">
            <div className="lightbox__title">
              <strong>{design.title}</strong>
              <span>
                {index + 1} / {images.length}
              </span>
            </div>
            <div className="lightbox__tools">
              <button
                type="button"
                className="lb-btn"
                onClick={close}
                aria-label={t("gallery.closeGallery")}
                title={t("gallery.close")}
                ref={closeRef}
              >
                <Close size={18} />
              </button>
            </div>
          </div>

          <div className="lightbox__stage">
            <button
              type="button"
              className="lightbox__nav lightbox__nav--prev"
              onClick={() => step(-1)}
              aria-label={t("gallery.prevImage")}
            >
              <ChevronRight size={22} />
            </button>
            <img
              key={current.id || current.url}
              className="lightbox__img"
              src={current.url}
              alt={
                current.caption ||
                `${design.title} — ${fill(t("gallery.imageAlt"), { n: index + 1 })}`
              }
            />
            <button
              type="button"
              className="lightbox__nav lightbox__nav--next"
              onClick={() => step(1)}
              aria-label={t("gallery.nextImage")}
            >
              <ChevronLeft size={22} />
            </button>
          </div>

          <div className="lightbox__bottom">
            <span className="lightbox__counter" aria-live="polite">
              {current.caption ||
                `${design.title} — ${fill(t("gallery.counter"), {
                  i: index + 1,
                  n: images.length,
                })}`}
            </span>
            <div className="lightbox__thumbs">
              {images.map((image, i) => (
                <button
                  key={image.id || `${image.url}-thumb-${i}`}
                  type="button"
                  className={`lb-thumb${i === index ? " is-active" : ""}`}
                  onClick={() => setIndex(i)}
                  aria-label={fill(t("gallery.viewImage"), { n: i + 1 })}
                  aria-current={i === index ? "true" : undefined}
                >
                  <img src={image.url} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
