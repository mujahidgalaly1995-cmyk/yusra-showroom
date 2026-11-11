export function designHref(
  slug: string,
  knownSlugs?: ReadonlySet<string>,
): string {
  if (knownSlugs?.has(slug)) return `/designs/${slug}`;
  return `/design?slug=${encodeURIComponent(slug)}`;
}
