"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpLeft,
  Close,
  Home,
  ImageIcon,
  LayoutGrid,
  Logout,
  MessageSquare,
  Menu,
  Pencil,
  Settings,
} from "@/components/site/Icons";
import { showSaveToast } from "./ToastHost";

type Counts = {
  designs: number;
  categories: number;
  messages: number;
  unread: number;
};

const links = [
  { href: "/admin", label: "پێشکەوتن", icon: Home, exact: true },
  { href: "/admin/designs", label: "دیزاینەکان", icon: ImageIcon, count: "designs" as const },
  { href: "/admin/content", label: "ناوەڕۆک", icon: Pencil },
  { href: "/admin/categories", label: "پۆلەکان", icon: LayoutGrid, count: "categories" as const },
  { href: "/admin/messages", label: "نامەکان", icon: MessageSquare, count: "unread" as const },
  { href: "/admin/settings", label: "ڕێکخستن", icon: Settings },
];

export default function AdminShell({
  children,
  brandName,
  brandLatin,
  logo,
  counts,
}: {
  children: React.ReactNode;
  brandName: string;
  brandLatin: string;
  logo?: string;
  counts: Counts;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [liveCounts, setLiveCounts] = useState(counts);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    setLiveCounts(counts);
  }, [counts]);

  useEffect(() => {
    let stopped = false;
    let timer = 0;
    let controller: AbortController | undefined;
    let lastId: string | null | undefined;
    let lastUnread = 0;

    const poll = async () => {
      if (stopped || document.hidden) return;
      controller?.abort();
      controller = new AbortController();
      try {
        const response = await fetch("/api/admin/messages/notifications", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok || stopped) return;
        const data = (await response.json()) as {
          total: number;
          unread: number;
          latest: { id: string; name: string } | null;
        };
        setLiveCounts((current) => ({
          ...current,
          messages: data.total,
          unread: data.unread,
        }));
        if (lastId === undefined) {
          lastId = data.latest?.id ?? null;
          lastUnread = data.unread;
          return;
        }
        if (data.latest && data.latest.id !== lastId) {
          const added = data.unread - lastUnread;
          lastId = data.latest.id;
          lastUnread = data.unread;
          if (added > 0) {
            showSaveToast(
              added > 1
                ? `${added} نامەی نوێ هاتووە.`
                : `نامەیەکی نوێ لە ${data.latest.name}.`,
            );
          }
          if (pathnameRef.current === "/admin/messages") router.refresh();
          return;
        }
        lastId = data.latest?.id ?? null;
        lastUnread = data.unread;
      } catch {
        // A slow or interrupted poll must not affect the dashboard.
      }
    };

    void poll();
    timer = window.setInterval(() => void poll(), 20000);
    const onVisible = () => {
      if (!document.hidden) void poll();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      controller?.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [router]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const logout = async () => {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.replace("/admin/login");
    } finally {
      setBusy(false);
    }
  };

  const nav = (
    <>
      <Link href="/admin" className="brand" aria-label={`${brandName} — پانێل`}>
        {logo ? (
          <img className="brand-logo brand-logo--admin" src={logo} alt={brandName} />
        ) : (
          <span className="brand-mark latin">MG</span>
        )}
        <span className="brand-text">
          <span className="brand-name">{brandName}</span>
          <span className="brand-sub">{brandLatin}</span>
        </span>
      </Link>
      <p className="admin-label">بەڕێوەبردن</p>
      <nav className="admin-nav" aria-label="ناوەڕۆکی پانێل">
        {links.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          const count =
            item.count && liveCounts[item.count] > 0
              ? liveCounts[item.count]
              : null;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={active ? "is-active" : ""}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={18} />
              {item.label}
              {count !== null && <span className="nav-count">{count}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="admin-sidebar__foot">
        <Link href="/" target="_blank" rel="noreferrer">
          <ArrowUpLeft size={17} />
          بینینی ماڵپەڕ
        </Link>
        <button type="button" onClick={logout} disabled={busy}>
          <Logout size={17} />
          {busy ? "دەردەچێت…" : "دەرچوون"}
        </button>
      </div>
    </>
  );

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${open ? " is-open" : ""}`}>{nav}</aside>
      {open && (
        <button
          type="button"
          className="admin-scrim"
          aria-label="داخستنی لیستی لا"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="admin-main-wrap">
        <div className="admin-topbar">
          <div className="admin-topbar__right">
            <button
              type="button"
              className="icon-btn"
              aria-label={open ? "داخستنی لیست" : "کردنەوەی لیست"}
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <Close size={20} /> : <Menu size={20} />}
            </button>
            <span className="brand-name">{brandName}</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={logout}
            disabled={busy}
            aria-label="دەرچوون"
          >
            <Logout size={18} />
          </button>
        </div>
        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}
