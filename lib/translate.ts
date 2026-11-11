const cache = new Map<string, string>();

async function fetchTranslation(
  text: string,
  target: "ar" | "en",
  signal?: AbortSignal,
): Promise<string> {
  const key = `${target}:${text}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=ckb&tl=${target}&dt=t&q=${encodeURIComponent(
    text.slice(0, 4500),
  )}`;
  const response = await fetch(url, {
    signal: signal ?? AbortSignal.timeout(12000),
    headers: { "User-Agent": "Mozilla/5.0" },
  });
  if (!response.ok) throw new Error(`translate ${response.status}`);
  const data = (await response.json()) as unknown;
  const segments = Array.isArray(data) ? (data[0] as unknown) : null;
  if (!Array.isArray(segments)) throw new Error("translate bad shape");
  const translated = segments
    .map((segment) =>
      Array.isArray(segment) && typeof segment[0] === "string" ? segment[0] : "",
    )
    .join("");
  if (!translated.trim()) throw new Error("translate empty");
  cache.set(key, translated);
  return translated;
}

export async function translateText(text: string, target: "ar" | "en") {
  const source = text.trim();
  if (!source) return "";
  try {
    return await fetchTranslation(source, target);
  } catch {
    return "";
  }
}

export async function translateAll(
  entries: Array<{
    text: string;
    targets?: ("ar" | "en")[];
    set: (value: string, lang: "ar" | "en") => void;
  }>,
  options?: { budgetMs?: number; concurrency?: number },
) {
  const jobs: Array<{
    text: string;
    target: "ar" | "en";
    set: (value: string, lang: "ar" | "en") => void;
  }> = [];
  const enqueue = (target: "ar" | "en") => {
    for (const entry of entries) {
      const source = entry.text.trim();
      if (!source || (entry.targets && !entry.targets.includes(target))) continue;
      jobs.push({ text: source, target, set: entry.set });
    }
  };
  enqueue("ar");
  enqueue("en");
  if (jobs.length === 0) return;

  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    options?.budgetMs ?? 15000,
  );
  let cursor = 0;
  const worker = async () => {
    while (cursor < jobs.length && !controller.signal.aborted) {
      const job = jobs[cursor++];
      try {
        const translated = await fetchTranslation(
          job.text,
          job.target,
          controller.signal,
        );
        if (translated) job.set(translated, job.target);
      } catch {
        // a failed text must never block saving
      }
    }
  };
  try {
    const workers = Math.min(options?.concurrency ?? 8, jobs.length);
    await Promise.all(Array.from({ length: workers }, worker));
  } finally {
    clearTimeout(timer);
  }
}
