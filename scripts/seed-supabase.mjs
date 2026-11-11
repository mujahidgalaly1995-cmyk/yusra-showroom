import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const envFile = path.join(root, ".env.local");
if (!fs.existsSync(envFile)) {
  console.error(".env.local not found. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.");
  process.exit(1);
}

const env = {};
for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
  const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (match) env[match[1]] = match[2].replace(/^["']|["']$/g, "");
}

const url = (env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const key = env.SUPABASE_SERVICE_ROLE_KEY || "";
if (!url || !key) {
  console.error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required in .env.local");
  process.exit(1);
}

const store = JSON.parse(fs.readFileSync(path.join(root, "data", "store.json"), "utf8"));
const payload = {
  settings: store.settings,
  categories: store.categories,
  designs: (store.designs || []).filter((design) => design.status === "published"),
};

const response = await fetch(`${url}/rest/v1/site_content`, {
  method: "POST",
  headers: {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates,return=minimal",
  },
  body: JSON.stringify({ id: "store", data: payload, updated_at: new Date().toISOString() }),
});

if (!response.ok) {
  console.error("seed failed", response.status, await response.text());
  process.exit(1);
}
console.log(
  `seeded: ${payload.designs.length} designs, ${payload.categories.length} categories, ${payload.settings.heroImages.length} hero images`,
);
