import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const envFile = path.join(root, ".env.local");
const env = {};
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match) env[match[1]] = match[2].trim();
  }
}

const SUPABASE_URL = (env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY || "";
if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const cache = new Map();

async function fetchTranslation(text, target) {
  const key = `${target}:${text}`;
  if (cache.has(key)) return cache.get(key);
  const url =
    "https://translate.googleapis.com/translate_a/single?client=gtx&sl=ckb&tl=" +
    target +
    "&dt=t&q=" +
    encodeURIComponent(text);
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0" },
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) {
        await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
        continue;
      }
      const data = await response.json();
      const value = (data?.[0] ?? [])
        .map((segment) => segment?.[0] ?? "")
        .join("")
        .trim();
      if (value) {
        cache.set(key, value);
        return value;
      }
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
  }
  return "";
}

async function translatePair(text) {
  const [ar, en] = await Promise.all([
    fetchTranslation(text, "ar"),
    fetchTranslation(text, "en"),
  ]);
  return { ar, en };
}

const queue = [];
function enqueue(text, apply, ready = false) {
  if (ready || !text || !text.trim()) return;
  queue.push({ text, apply });
}
const hasBoth = (ar, en) => Boolean(ar && en);

async function runQueue() {
  let index = 0;
  let done = 0;
  const worker = async () => {
    while (index < queue.length) {
      const current = queue[index++];
      const { ar, en } = await translatePair(current.text);
      if (ar) current.apply(ar, "ar");
      if (en) current.apply(en, "en");
      done++;
      if (done % 20 === 0) console.log(`translated ${done}/${queue.length}`);
    }
  };
  await Promise.all(Array.from({ length: 5 }, worker));
}

const response = await fetch(
  `${SUPABASE_URL}/rest/v1/site_content?id=eq.store&select=data`,
  {
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
    },
  },
);
if (!response.ok) {
  console.error("Failed to read store:", response.status, await response.text());
  process.exit(1);
}
const rows = await response.json();
const data = rows?.[0]?.data;
if (!data) {
  console.error("No store row found");
  process.exit(1);
}

const settings = data.settings ?? {};
const categories = data.categories ?? [];
const designs = data.designs ?? [];

settings.translations = settings.translations ?? {};
const content = settings.content ?? {};
content.translations = content.translations ?? {};

const settingsFields = ["tagline", "about", "heroTitle", "heroTitleAccent", "heroSubtitle", "workingHours"];
for (const field of settingsFields) {
  const value = settings[field];
  if (typeof value !== "string" || !value.trim()) continue;
  enqueue(
    value,
    (translated, lang) => {
      settings.translations[lang] = settings.translations[lang] ?? {};
      settings.translations[lang][field] = translated;
    },
    hasBoth(settings.translations.ar?.[field], settings.translations.en?.[field]),
  );
}

for (const stat of settings.stats ?? []) {
  enqueue(
    stat.label,
    (translated, lang) => {
      if (lang === "ar") stat.labelAr = translated;
      else stat.labelEn = translated;
    },
    hasBoth(stat.labelAr, stat.labelEn),
  );
}

for (const branch of settings.branches ?? []) {
  enqueue(
    branch.name,
    (translated, lang) => {
      if (lang === "ar") branch.nameAr = translated;
      else branch.nameEn = translated;
    },
    hasBoth(branch.nameAr, branch.nameEn),
  );
}

const skipContentKeys = new Set(["marquee", "values", "steps", "translations"]);
for (const [key, value] of Object.entries(content)) {
  if (skipContentKeys.has(key) || typeof value !== "string" || !value.trim()) continue;
  enqueue(
    value,
    (translated, lang) => {
      content.translations[lang] = content.translations[lang] ?? {};
      content.translations[lang][key] = translated;
    },
    hasBoth(content.translations.ar?.[key], content.translations.en?.[key]),
  );
}

if (Array.isArray(content.marquee)) {
  content.marquee.forEach((item, index) => {
    enqueue(
      item,
      (translated, lang) => {
        const target = (content.translations[lang] = content.translations[lang] ?? {});
        const items = [...(target.marquee ?? [])];
        items[index] = translated;
        target.marquee = items;
      },
      hasBoth(content.translations.ar?.marquee?.[index], content.translations.en?.marquee?.[index]),
    );
  });
}

for (const key of ["values", "steps"]) {
  (content[key] ?? []).forEach((item, index) => {
    for (const field of ["title", "text"]) {
      enqueue(
        item[field],
        (translated, lang) => {
          const target = (content.translations[lang] = content.translations[lang] ?? {});
          const items = [...(target[key] ?? [])];
          items[index] = { title: "", text: "", ...(items[index] ?? {}) };
          items[index][field] = translated;
          target[key] = items;
        },
        hasBoth(
          content.translations.ar?.[key]?.[index]?.[field],
          content.translations.en?.[key]?.[index]?.[field],
        ),
      );
    }
  });
}

for (const category of categories) {
  enqueue(
    category.name,
    (translated, lang) => {
      if (lang === "ar") category.nameAr = translated;
      else category.nameEn = translated;
    },
    hasBoth(category.nameAr, category.nameEn),
  );
}

for (const design of designs) {
  const fields = {
    title: ["titleAr", "titleEn"],
    summary: ["summaryAr", "summaryEn"],
    description: ["descriptionAr", "descriptionEn"],
    location: ["locationAr", "locationEn"],
  };
  for (const [field, [arKey, enKey]] of Object.entries(fields)) {
    const value = design[field];
    if (typeof value !== "string" || !value.trim()) continue;
    enqueue(
      value,
      (translated, lang) => {
        design[lang === "ar" ? arKey : enKey] = translated;
      },
      hasBoth(design[arKey], design[enKey]),
    );
  }
  (design.services ?? []).forEach((service, index) => {
    enqueue(
      service,
      (translated, lang) => {
        const key = lang === "ar" ? "servicesAr" : "servicesEn";
        const items = [...(design[key] ?? design.services)];
        items[index] = translated;
        design[key] = items;
      },
      hasBoth(design.servicesAr?.[index], design.servicesEn?.[index]),
    );
  });
  (design.images ?? []).forEach((image) => {
    enqueue(
      image.caption,
      (translated, lang) => {
        if (lang === "ar") image.captionAr = translated;
        else image.captionEn = translated;
      },
      hasBoth(image.captionAr, image.captionEn),
    );
  });
}

console.log(`Queued ${queue.length} texts`);
await runQueue();

const patch = await fetch(`${SUPABASE_URL}/rest/v1/site_content?id=eq.store`, {
  method: "PATCH",
  headers: {
    apikey: SERVICE_KEY,
    Authorization: `Bearer ${SERVICE_KEY}`,
    "Content-Type": "application/json",
    Prefer: "return=minimal",
  },
  body: JSON.stringify({ data }),
});
if (!patch.ok) {
  console.error("Failed to save store:", patch.status, await patch.text());
  process.exit(1);
}
console.log("Store translations saved.");
