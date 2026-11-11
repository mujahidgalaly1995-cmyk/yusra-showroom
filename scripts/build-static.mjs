import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const src = path.join(root, "deploy", "static", "src");
const SITE_URL = "https://mg-showroom-hxa7lq1jak0.qoder.website";

async function reset() {
  await fsp.rm(src, { recursive: true, force: true });
  await fsp.mkdir(src, { recursive: true });
}

async function copyDir(from, to, filter) {
  await fsp.cp(path.join(root, from), path.join(src, to), {
    recursive: true,
    filter: (source) => (filter ? filter(source) : true),
  });
}

async function writePlainLink() {
  const code = `import type { AnchorHTMLAttributes, ReactNode } from "react";

const htmlPages = new Set(["about", "contact", "designs", "design"]);

export function staticHref(href: string) {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const hashIndex = href.indexOf("#");
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : "";
  const rest = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
  const queryIndex = rest.indexOf("?");
  const query = queryIndex >= 0 ? rest.slice(queryIndex) : "";
  const pathname = queryIndex >= 0 ? rest.slice(0, queryIndex) : rest;
  if (pathname.endsWith(".html")) return href;
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 1 && htmlPages.has(segments[0])) {
    return \`/\${segments[0]}.html\${query}\${hash}\`;
  }
  if (segments.length === 2 && segments[0] === "designs") {
    return \`/designs/\${segments[1]}.html\${query}\${hash}\`;
  }
  return href;
}

export default function Link({
  href,
  children,
  ...rest
}: { href: string; children?: ReactNode } & Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href"
>) {
  return (
    <a href={staticHref(href)} {...rest}>
      {children}
    </a>
  );
}
`;
  await fsp.writeFile(path.join(src, "lib", "plain-link.tsx"), code, "utf8");
}

async function patchFiles() {
  await writePlainLink();
  const appDir = path.join(src, "app");
  const walk = async (dir) => {
    for (const entry of await fsp.readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (/\.(ts|tsx)$/.test(entry.name)) {
        let text = await fsp.readFile(full, "utf8");
        const next = text
          .replace(
            /export const dynamic = "force-dynamic";\r?\n\r?\n?/g,
            "",
          )
          .replace(
            /from "next\/link"/g,
            'from "@/lib/plain-link"',
          );
        if (next !== text) await fsp.writeFile(full, next, "utf8");
      }
    }
  };
  await walk(appDir);
  await walk(path.join(src, "components"));

  const detail = path.join(appDir, "(site)", "designs", "[slug]", "page.tsx");
  let text = await fsp.readFile(detail, "utf8");
  text = text.replace(
    "export default async function DesignDetailPage",
    `export async function generateStaticParams() {
  const store = await readStore();
  return store.designs
    .filter((design) => design.status === "published")
    .map((design) => ({ slug: design.slug }));
}

export default async function DesignDetailPage`,
  );
  await fsp.writeFile(detail, text, "utf8");
}

async function removeUnsupported() {
  for (const file of ["sitemap.ts", "robots.ts"]) {
    await fsp.rm(path.join(src, "app", file), { force: true });
  }
  await fsp.writeFile(
    path.join(src, "public", "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
    "utf8",
  );
}

async function build() {
  const config = `/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  devIndicators: false,
  output: "export",
  trailingSlash: false,
};

export default nextConfig;
`;
  await fsp.writeFile(path.join(src, "next.config.mjs"), config, "utf8");

  const link = path.join(src, "node_modules");
  await fsp.rm(link, { recursive: true, force: true });
  fs.symlinkSync(path.join(root, "node_modules"), link, "junction");

  const env = {
    ...process.env,
    NEXT_PUBLIC_STATIC: "1",
    NEXT_PUBLIC_SITE_URL: SITE_URL,
  };
  const envFile = path.join(root, ".env.local");
  if (fs.existsSync(envFile)) {
    for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!match) continue;
      const key = match[1];
      const value = match[2].replace(/^["']|["']$/g, "");
      if (key === "NEXT_PUBLIC_SUPABASE_URL" || key === "NEXT_PUBLIC_SUPABASE_ANON_KEY") {
        env[key] = value;
      }
    }
  }

  const result = spawnSync("npx", ["next", "build"], {
    cwd: src,
    stdio: "inherit",
    shell: true,
    env,
  });
  if (result.status !== 0) throw new Error("static build failed");
}

await reset();
await copyDir("app", "app", (source) => {
  const rel = path.relative(path.join(root, "app"), source).split(path.sep);
  return rel[0] !== "api" && rel[0] !== "admin" && !source.endsWith(".bak");
});
await copyDir("components", "components", (source) => {
  const rel = path.relative(path.join(root, "components"), source).split(path.sep);
  return rel[0] !== "admin" && !source.endsWith(".bak");
});
await copyDir("lib", "lib");
await copyDir("public", "public");
await copyDir("data", "data");
for (const file of ["tsconfig.json", "next-env.d.ts", "package.json"]) {
  await fsp.copyFile(path.join(root, file), path.join(src, file));
}

async function rewriteLinks() {
  const outDir = path.join(src, "out");
  const files = await fsp.readdir(outDir, { recursive: true });
  for (const file of files) {
    if (!file.endsWith(".html")) continue;
    const full = path.join(outDir, file);
    let text = await fsp.readFile(full, "utf8");
    const next = text.replace(
      /href="\/(about|contact|designs|design)(\?[^"]*)?"/g,
      (_match, page, query) => `href="/${page}.html${query ?? ""}"`,
    ).replace(
      /href="\/designs\/([a-z0-9-]+)(\?[^"]*)?"/g,
      (_match, slug, query) => `href="/designs/${slug}.html${query ?? ""}"`,
    );
    if (next !== text) await fsp.writeFile(full, next, "utf8");
  }
}

async function writeSitemap() {
  const outDir = path.join(src, "out");
  const store = JSON.parse(
    await fsp.readFile(path.join(root, "data", "store.json"), "utf8"),
  );
  const pages = [
    { loc: `${SITE_URL}/`, priority: "1.0", changefreq: "weekly" },
    { loc: `${SITE_URL}/designs.html`, priority: "0.8", changefreq: "weekly" },
    { loc: `${SITE_URL}/about.html`, priority: "0.7", changefreq: "monthly" },
    { loc: `${SITE_URL}/contact.html`, priority: "0.7", changefreq: "monthly" },
    ...store.designs
      .filter((design) => design.status === "published")
      .map((design) => ({
        loc: `${SITE_URL}/designs/${design.slug}.html`,
        lastmod: String(design.updatedAt || "").slice(0, 10),
        priority: "0.7",
        changefreq: "monthly",
      })),
  ];
  const body = pages
    .map(
      (page) =>
        `  <url>\n    <loc>${page.loc}</loc>${
          page.lastmod ? `\n    <lastmod>${page.lastmod}</lastmod>` : ""
        }\n    <changefreq>${page.changefreq}</changefreq>\n    <priority>${page.priority}</priority>\n  </url>\n`,
    )
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}</urlset>\n`;
  await fsp.writeFile(path.join(outDir, "sitemap.xml"), xml, "utf8");
}

await patchFiles();
await removeUnsupported();
await build();
await rewriteLinks();
await writeSitemap();

console.log("static output:", path.join(src, "out"));
