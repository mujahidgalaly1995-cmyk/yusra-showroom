"use client";

import { useEffect, useState } from "react";
import DesignDetailView from "./DesignDetailView";

export default function DesignQueryView() {
  const [slug, setSlug] = useState<string | null>(null);

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("slug");
    setSlug(value ?? "");
  }, []);

  if (slug === null) {
    return <div className="container" style={{ minHeight: "60vh" }} />;
  }

  return <DesignDetailView slug={slug} />;
}
