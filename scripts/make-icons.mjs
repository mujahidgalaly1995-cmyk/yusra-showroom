import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const iconsDir = path.join(root, "public", "icons");

async function loadLogo() {
  const store = JSON.parse(
    await fs.readFile(path.join(root, "data", "store.json"), "utf8"),
  );
  const logo = store.settings?.logo || "";
  if (!logo) return null;
  if (/^https?:\/\//.test(logo)) {
    const response = await fetch(logo);
    if (!response.ok) throw new Error(`logo download failed: ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  }
  if (logo.startsWith("/")) {
    const file = path.join(root, "public", logo.slice(1));
    return fs.readFile(file);
  }
  return null;
}

async function square(sharp, input, size, inset) {
  const inner = Math.round(size * (1 - inset * 2));
  const logo = await sharp(input)
    .resize(inner, inner, { fit: "cover" })
    .png()
    .toBuffer();
  if (inset === 0) {
    return sharp(logo).resize(size, size, { fit: "cover" }).png().toBuffer();
  }
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 238, g: 241, b: 242, alpha: 1 },
    },
  })
    .composite([{ input: logo, gravity: "center" }])
    .png()
    .toBuffer();
}

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.warn("make-icons: sharp unavailable, keeping existing icons.");
  process.exit(0);
}

let input;
try {
  input = await loadLogo();
} catch (error) {
  console.warn(`make-icons: ${error.message}, keeping existing icons.`);
  process.exit(0);
}
if (!input) {
  console.warn("make-icons: no logo configured, keeping existing icons.");
  process.exit(0);
}

await fs.mkdir(iconsDir, { recursive: true });

const outputs = [
  { file: path.join(iconsDir, "icon-192.png"), size: 192, inset: 0 },
  { file: path.join(iconsDir, "icon-512.png"), size: 512, inset: 0 },
  { file: path.join(iconsDir, "maskable-512.png"), size: 512, inset: 0.1 },
  { file: path.join(root, "app", "apple-icon.png"), size: 180, inset: 0 },
];

for (const target of outputs) {
  const buffer = await square(sharp, input, target.size, target.inset);
  await fs.writeFile(target.file, buffer);
  console.log(
    `make-icons: ${path.relative(root, target.file)} ${target.size}x${target.size}`,
  );
}
