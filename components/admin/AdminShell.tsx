"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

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
            item.count && counts[item.count] > 0 ? counts[item.count] : null;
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
