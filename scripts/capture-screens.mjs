#!/usr/bin/env node
/**
 * Capture screenshots of the MallMate web build into `output/screens/`.
 *
 * Pipeline (local, no extra npm dependencies):
 *   1. `expo export:web` (webpack, matches webpack.config.js) bundles the
 *      app into `web-build/` (skippable with `--skip-export` if the build
 *      is already fresh).
 *   2. A tiny static server serves `web-build/` with an SPA fallback so
 *      deep-link URLs (`/Main/Home`, `/MerchantDetail?merchantId=…`) load.
 *   3. Headless Chrome/Chromium is driven over the DevTools protocol
 *      (CDP; Node's built-in WebSocket — needs Node 22+): each screen URL
 *      is opened in a fresh temp profile, the script waits until the page
 *      text is complete and stable (real time — the old
 *      `--screenshot --virtual-time-budget` pipeline captured stale
 *      compositor frames, e.g. the boot Onboarding route under /Signin),
 *      rejects captures that still show the boot/loading frame, then
 *      writes a PNG per screen.
 *
 * Chrome binary resolution order: $CHROME_PATH, google-chrome-stable,
 * google-chrome, chromium, chromium-browser (first that responds to
 * `--version`). Fails the run with a non-zero exit code if any capture
 * is missing, suspiciously small, or fails the content guard.
 *
 * Usage:
 *   node scripts/capture-screens.mjs [--skip-export] [--out DIR] [--port N]
 *                                    [--only name[,name…]]
 */

import { spawn, spawnSync } from "node:child_process";
import {
  createReadStream,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WEB_BUILD = path.join(ROOT, "web-build");
const VIEWPORT = { width: 390, height: 844 };
const MIN_PNG_BYTES = 5 * 1024;
const NAVIGATION_TIMEOUT_MS = 15000;
const MIN_WAIT_MS = 1200;
const STABILITY_GAP_MS = 400;
const SETTLE_MS = 300;
/** Boot-intermediate guard: no non-onboarding screen may show this copy. */
const ONBOARDING_GUARD_TEXT = "Every mall in one app";

/**
 * Screens to capture: name → deep-link path. Mock data drives most of the
 * app, so ids are stable fixtures from `src/mock/`. The list mirrors every
 * route registered in `src/navigators/index.js` (tabs plus root stack);
 * parameterised screens link to the params their callers actually pass, and
 * screens whose params are objects (seat confirm/session) are captured in
 * their designed missing-param state — query params arrive as strings, so
 * an object fixture cannot round-trip through a URL.
 */
const SCREENS = [
  { name: "onboarding", path: "/Onboarding" },
  { name: "signin", path: "/Signin" },
  { name: "signup", path: "/Signup" },
  { name: "forgot-password", path: "/ForgotPassword" },
  { name: "register-phone", path: "/RegisterPhone?flow=register&username=testuser" },
  { name: "country-picker", path: "/CountryPicker" },
  {
    name: "verification",
    path: "/Verification?flow=register&username=testuser&destination=%2B923001234567",
  },
  { name: "home", path: "/Main/Home" },
  { name: "explore", path: "/Main/Explore" },
  { name: "map-tab", path: "/Main/Map" },
  { name: "rewards", path: "/Main/Rewards" },
  { name: "profile", path: "/Main/Profile" },
  { name: "mall-selector", path: "/MallSelector" },
  { name: "search", path: "/Search?q=spice" },
  { name: "restaurant-list", path: "/RestaurantList?kind=restaurants" },
  { name: "outlet-list", path: "/OutletList?kind=outlets" },
  { name: "merchant-detail", path: "/MerchantDetail?merchantId=lucky-m-1" },
  { name: "menu", path: "/Menu?merchantId=lucky-m-1" },
  { name: "menu-item", path: "/MenuItem?merchantId=lucky-m-1&itemId=lucky-m-1-i1" },
  { name: "offer-detail", path: "/OfferDetail?offerId=lucky-discount-1" },
  { name: "favorites", path: "/Favorites" },
  { name: "events", path: "/Events" },
  { name: "event-detail", path: "/EventDetail?eventId=lucky-event-1" },
  { name: "food-court", path: "/FoodCourt" },
  { name: "seat-scan", path: "/SeatScan" },
  { name: "seat-confirm", path: "/SeatConfirm" },
  { name: "seat-session", path: "/SeatSession" },
  { name: "seat-session-end", path: "/SeatSessionEnd?reason=expired" },
  { name: "seat-help", path: "/SeatHelp?outcome=OCCUPIED" },
  { name: "floor-map", path: "/FloorMap" },
  { name: "destination-search", path: "/DestinationSearch" },
  { name: "destination-detail", path: "/DestinationDetail?destinationId=lz-2-foodcourt" },
  {
    name: "start-point-select",
    path: "/StartPointSelect?destinationId=lz-2-foodcourt",
  },
  {
    name: "route-preview",
    path: "/RoutePreview?destinationId=lz-2-foodcourt&startId=lz-g-entrance",
  },
  { name: "order-history", path: "/OrderHistory" },
  { name: "order-detail", path: "/OrderDetail?orderId=mm-order-1042" },
  { name: "settings", path: "/Settings" },
  { name: "profile-placeholder", path: "/ProfilePlaceholder" },
];

const MIME = {
  ".css": "text/css",
  ".gif": "image/gif",
  ".html": "text/html",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".js": "text/javascript",
  ".json": "application/json",
  ".map": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".txt": "text/plain",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function parseArgs(argv) {
  const args = { skipExport: false, out: "output/screens", port: 4311, only: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--skip-export") args.skipExport = true;
    else if (arg === "--out") args.out = argv[++i];
    else if (arg === "--port") args.port = Number(argv[++i]);
    else if (arg === "--only") args.only = argv[++i].split(",").map((s) => s.trim());
    else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(2);
    }
  }
  return args;
}

function run(command, commandArgs, label) {
  console.log(`\n> ${command} ${commandArgs.join(" ")}`);
  const result = spawnSync(command, commandArgs, { cwd: ROOT, stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`${label} failed with exit code ${result.status ?? "signal"}`);
  }
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "google-chrome-stable",
    "google-chrome",
    "chromium",
    "chromium-browser",
  ].filter(Boolean);
  for (const bin of candidates) {
    const probe = spawnSync(bin, ["--version"], { stdio: "ignore" });
    if (probe.status === 0) return bin;
  }
  throw new Error(
    "No Chrome/Chromium binary found. Set CHROME_PATH or install google-chrome/chromium.",
  );
}

function startStaticServer(rootDir, port) {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    let filePath = path.join(rootDir, urlPath);
    if (!filePath.startsWith(rootDir)) {
      res.writeHead(403).end();
      return;
    }
    if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
      filePath = path.join(rootDir, "index.html"); // SPA fallback
    }
    res.writeHead(200, {
      "content-type": MIME[path.extname(filePath)] || "application/octet-stream",
    });
    createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve, reject) => {
    server.on("error", reject);
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readDevToolsPort(userDataDir) {
  try {
    const firstLine = readFileSync(path.join(userDataDir, "DevToolsActivePort"), "utf8")
      .split("\n")[0]
      .trim();
    const port = Number(firstLine);
    return Number.isInteger(port) && port > 0 ? port : null;
  } catch {
    return null;
  }
}

async function connectCdp(port) {
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((res) => res.json());
  const page = targets.find((target) => target.type === "page");
  if (!page?.webSocketDebuggerUrl) {
    throw new Error("No DevTools page target found");
  }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", () => reject(new Error("DevTools WebSocket failed")), {
      once: true,
    });
  });
  let nextId = 0;
  const pending = new Map();
  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
    }
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = (nextId += 1);
      pending.set(id, (message) => {
        if (message.error) reject(new Error(`${method}: ${message.error.message}`));
        else resolve(message.result);
      });
      ws.send(JSON.stringify({ id, method, params }));
    });
  return { ws, send };
}

/**
 * Open `url` in a fresh headless Chrome profile, wait (real time) until the
 * page text is complete, stable and passes the content guard, then write a
 * screenshot of the current frame. Real-time waits matter: the previous
 * `--screenshot --virtual-time-budget` pipeline captured stale compositor
 * frames (the boot Onboarding route under /Signin once the onboarding gate
 * landed), while the DOM already showed the target screen.
 */
async function capture(chromeBin, url, outFile, screenName) {
  if (typeof WebSocket === "undefined") {
    throw new Error("Node 22+ is required (built-in WebSocket) to run the capture pipeline");
  }
  const userDataDir = mkdtempSync(path.join(os.tmpdir(), "mallmate-capture-"));
  const child = spawn(
    chromeBin,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--hide-scrollbars",
      "--mute-audio",
      "--force-device-scale-factor=1",
      `--window-size=${VIEWPORT.width},${VIEWPORT.height}`,
      `--user-data-dir=${userDataDir}`,
      "--remote-debugging-port=0",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  let stderr = "";
  child.stderr.on("data", (chunk) => {
    stderr += chunk.toString();
  });

  const killAndCleanup = () => {
    child.kill("SIGKILL");
    rmSync(userDataDir, { recursive: true, force: true });
  };

  try {
    let port = null;
    const deadline = Date.now() + 10000;
    while (!port && Date.now() < deadline) {
      if (child.exitCode !== null) {
        throw new Error(`Chrome exited early (code ${child.exitCode}): ${stderr.slice(-300)}`);
      }
      port = readDevToolsPort(userDataDir);
      if (!port) await sleep(100);
    }
    if (!port) throw new Error("Chrome DevTools port never appeared");

    const { ws, send } = await connectCdp(port);
    try {
      await send("Page.enable");
      await send("Runtime.enable");
      await send("Emulation.setDeviceMetricsOverride", {
        width: VIEWPORT.width,
        height: VIEWPORT.height,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await send("Page.navigate", { url });

      const startedAt = Date.now();
      let previousText = null;
      let stablePolls = 0;
      let lastText = "";
      while (Date.now() - startedAt < NAVIGATION_TIMEOUT_MS) {
        await sleep(previousText === null ? MIN_WAIT_MS : STABILITY_GAP_MS);
        const result = await send("Runtime.evaluate", {
          expression: `(() => {
            const text = (document.body && document.body.innerText) || "";
            return JSON.stringify({ ready: document.readyState, text });
          })()`,
          returnByValue: true,
        });
        const { ready, text } = JSON.parse(result.result.value);
        lastText = text;
        const normalized = text.replace(/\s+/g, " ").trim();
        const isOnboarding = screenName === "onboarding";
        const showsOnboarding = normalized.includes(ONBOARDING_GUARD_TEXT);
        // Ready = load complete, real content (not the boot LoadingState
        // frame), text unchanged across polls, and the right side of the
        // onboarding guard.
        const contentReady =
          ready === "complete" &&
          normalized.length >= 30 &&
          (isOnboarding ? showsOnboarding : !showsOnboarding);
        stablePolls = contentReady && text === previousText ? stablePolls + 1 : 0;
        previousText = text;
        if (stablePolls >= 1) break;
      }
      if (stablePolls < 1) {
        throw new Error(
          `Page never reached stable content (last text: ${lastText
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 120)})`,
        );
      }

      await sleep(SETTLE_MS);
      const shot = await send("Page.captureScreenshot", { format: "png" });
      writeFileSync(outFile, Buffer.from(shot.data, "base64"));
      ws.close();
    } finally {
      try {
        ws.close();
      } catch {
        /* already closed */
      }
    }
  } catch (err) {
    killAndCleanup();
    throw err instanceof Error ? err : new Error(String(err));
  }
  killAndCleanup();
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const outDir = path.resolve(ROOT, args.out);

  if (!args.skipExport || !existsSync(path.join(WEB_BUILD, "index.html"))) {
    run("npx", ["expo", "export:web"], "expo export:web");
  } else {
    console.log("\nSkipping export (--skip-export): reusing existing web-build/.");
  }
  if (!existsSync(path.join(WEB_BUILD, "index.html"))) {
    throw new Error(`Export finished but ${path.join(WEB_BUILD, "index.html")} is missing.`);
  }

  const chromeBin = findChrome();
  console.log(`\nUsing browser: ${chromeBin}`);

  mkdirSync(outDir, { recursive: true });
  const targets = args.only ? SCREENS.filter((screen) => args.only.includes(screen.name)) : SCREENS;
  if (!targets.length) throw new Error(`No matching screens for --only ${args.only}`);

  const server = await startStaticServer(WEB_BUILD, args.port);
  const base = `http://127.0.0.1:${args.port}`;
  const failures = [];
  let successes = 0;

  for (const screen of targets) {
    const outFile = path.join(outDir, `${screen.name}.png`);
    const url = `${base}${screen.path}`;
    try {
      await capture(chromeBin, url, outFile, screen.name);
      const bytes = statSync(outFile).size;
      if (bytes < MIN_PNG_BYTES) {
        failures.push(`${screen.name}: screenshot only ${bytes} bytes`);
        console.log(`✗ ${screen.name} — suspiciously small (${bytes} B)`);
      } else {
        successes += 1;
        console.log(`✓ ${screen.name} — ${path.relative(ROOT, outFile)} (${bytes} B)`);
      }
    } catch (err) {
      failures.push(`${screen.name}: ${err.message}`);
      console.log(`✗ ${screen.name} — ${err.message}`);
    }
  }

  server.close();
  console.log(
    `\nCaptured ${successes}/${targets.length} screens into ${path.relative(ROOT, outDir)}/`,
  );
  if (failures.length) {
    console.error("Failures:");
    failures.forEach((failure) => console.error(`  - ${failure}`));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
