import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { get } from "node:http";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const host = "127.0.0.1";
const port = 3000;
const url = `http://${host}:${port}/admin`;
const buildDir = path.join(root, ".next-production");
const stampFile = path.join(buildDir, ".dashboard-fingerprint.json");
const buildIdFile = path.join(buildDir, "BUILD_ID");
let activeChild;

async function readOptional(file) {
  try {
    return await readFile(file, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function fingerprint() {
  const hash = createHash("sha256");
  hash.update(`dashboard-v1\0${process.version}\0${process.platform}\0${process.arch}\0`);
  async function add(relative) {
    const full = path.join(root, relative);
    let info;
    try {
      info = await stat(full);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      hash.update(`${relative}\0missing\0`);
      return;
    }
    if (info.isDirectory()) {
      for (const name of (await readdir(full)).sort()) await add(`${relative}/${name}`);
    } else if (info.isFile()) {
      // Only digests are retained, including for environment files. Never log contents.
      hash.update(`${relative}\0`);
      hash.update(createHash("sha256").update(await readFile(full)).digest());
      hash.update("\0");
    }
  }

  // Runtime content in data/ and public/ is deliberately not a build input.
  for (const directory of ["app", "components", "lib"]) await add(directory);
  const configs = /^(?:(?:next|postcss|tailwind|eslint|babel)\.config\.[^.]+|(?:tsconfig|jsconfig)(?:\.[^.]+)*\.json|(?:middleware|instrumentation|instrumentation-client)\.[cm]?[jt]s|\.(?:eslintrc|babelrc)(?:\..+)?|\.browserslistrc|\.env(?:\..+)?)$/;
  for (const name of (await readdir(root)).sort()) {
    if (["package.json", "package-lock.json", "next-env.d.ts"].includes(name) || configs.test(name)) {
      await add(name);
    }
  }
  await add("scripts/start-dashboard.mjs");
  return hash.digest("hex");
}

function assertPortFree() {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", (error) => {
      reject(new Error(error.code === "EADDRINUSE"
        ? `Port ${port} is already in use. Dashboard was not started; no existing process was stopped.`
        : `Cannot listen on ${host}:${port} (${error.code}).`));
    });
    probe.listen({ host, port, exclusive: true }, () => {
      probe.close((error) => error ? reject(error) : resolve());
    });
  });
}

function runNext(args, extraEnv) {
  const child = spawn(process.execPath, [require.resolve("next/dist/bin/next"), ...args], {
    cwd: root,
    env: { ...process.env, ...extraEnv, NODE_ENV: "production" },
    stdio: "inherit",
  });
  activeChild = child;
  return new Promise((resolve, reject) => {
    child.once("error", (error) => {
      if (activeChild === child) activeChild = undefined;
      reject(error);
    });
    child.once("exit", (code, signal) => {
      if (activeChild === child) activeChild = undefined;
      if (code === 0) resolve();
      else reject(new Error(`Next.js ${args[0]} failed (${signal || `exit code ${code}`}).`));
    });
  });
}

function httpReady(signal) {
  return new Promise((resolve) => {
    const request = get(url, { signal, timeout: 2000, agent: false }, (response) => {
      response.on("error", () => resolve(false));
      response.resume();
      resolve(response.statusCode >= 200 && response.statusCode < 400);
    });
    request.on("timeout", () => request.destroy());
    request.on("error", () => resolve(false));
  });
}

async function waitForHttp(signal) {
  const deadline = Date.now() + 120_000;
  while (!signal.aborted && Date.now() < deadline) {
    if (await httpReady(signal)) return;
    await delay(250, undefined, { signal });
  }
  throw new Error(`Dashboard did not become HTTP-ready at ${url} within 120 seconds.`);
}

function openBrowser() {
  const command = process.platform === "win32"
    ? ["powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", `Start-Process '${url}'`]]
    : process.platform === "darwin" ? ["open", [url]] : ["xdg-open", [url]];
  const browser = spawn(command[0], command[1], {
    stdio: "ignore",
    detached: true,
    windowsHide: true,
  });
  const warn = () => console.warn(`Could not open the browser automatically. Visit ${url}`);
  browser.once("error", warn);
  browser.once("exit", (code) => { if (code !== 0) warn(); });
  browser.unref();
}

async function main() {
  // Check before any build work, then again in case the port was taken during the build.
  await assertPortFree();
  const current = await fingerprint();
  const buildId = (await readOptional(buildIdFile))?.trim();
  const expected = JSON.stringify({ fingerprint: current, buildId });
  if (!buildId || (await readOptional(stampFile))?.trim() !== expected) {
    console.log("Preparing the production dashboard (build missing or inputs changed)...");
    // A failed/interrupted build must never leave a reusable fingerprint.
    await rm(stampFile, { force: true });
    await runNext(["build"]);
    const newBuildId = (await readOptional(buildIdFile))?.trim();
    if (!newBuildId) throw new Error("Build completed without a production BUILD_ID.");
    // Next can update its generated TypeScript configuration during a successful build.
    await writeFile(stampFile, `${JSON.stringify({ fingerprint: await fingerprint(), buildId: newBuildId })}\n`);
  } else {
    console.log("Using the unchanged production dashboard build.");
  }

  await assertPortFree();
  const server = runNext(["start", "--hostname", host, "--port", String(port)], {
    MG_DASHBOARD_LOCAL: "1",
  });
  const readiness = new AbortController();
  try {
    await Promise.race([
      waitForHttp(readiness.signal),
      server.then(() => { throw new Error("Next.js exited before the dashboard was ready."); }),
    ]);
  } finally {
    readiness.abort();
  }
  console.log(`Dashboard ready: ${url}`);
  openBrowser();
  await server;
}

// Only manage the child created by this launcher, never an existing listener/process.
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    activeChild?.kill(signal);
    process.exit(signal === "SIGINT" ? 130 : 143);
  });
}

main().catch((error) => {
  activeChild?.kill();
  console.error(`Dashboard launch failed: ${error.message}`);
  process.exitCode = 1;
});
