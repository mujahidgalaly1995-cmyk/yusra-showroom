export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[\u064B-\u0652]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  const latin = cleaned.replace(/[^a-z0-9-]/g, "");
  if (latin.replace(/-/g, "").length >= 3) return latin;
  return `design-${Date.now().toString(36)}`;
}

export function uniqueSlug(base: string, taken: string[]): string {
  let slug = base;
  let i = 2;
  while (taken.includes(slug)) {
    slug = `${base}-${i}`;
    i += 1;
  }
  return slug;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function digitsOnly(input: string): string {
  return input.replace(/[^\d+]/g, "");
}

export function truncate(input: string, max = 120): string {
  if (input.length <= max) return input;
  return `${input.slice(0, max).trimEnd()}…`;
}
