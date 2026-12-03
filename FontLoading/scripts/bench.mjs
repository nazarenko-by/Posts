// Шрифти в NBY Shop: як було (зламаний CSS), next/font, Google Fonts <link> чи системний шрифт - LCP, CLS і запити шрифтів.
//   node scripts/bench.mjs <шлях до ShopProject> [runs=5]  →  results.json
// Для кожного варіанта: підміняємо app/layout.tsx (і для «як було» - app/globals.css) файлами з variants/, next build,
// next start, потім Playwright: мобільний екран 390×844, «повільний 4G» (150 мс RTT, 1,6 Мбіт/с) і CPU ×4 через CDP,
// новий профіль на кожен прогін. Метрики: FCP, LCP, CLS (PerformanceObserver), запити шрифтів - з CDP Network
// (початок, кінець, байти; Resource Timing не бачить файлів з fonts.gstatic.com). Наприкінці файли повертаються як були.
import { execSync, spawn } from "node:child_process";
import { copyFileSync, writeFileSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch { pw = require("/opt/npm-tools/node_modules/playwright"); }

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const shop = resolve(process.argv[2]);
const runs = Number(process.argv[3] || 5);
const VARIANTS = [
    { name: "as-is", layout: "as-is.tsx", css: "as-is.globals.css" },   // як у репо до 03.12.2026
    { name: "next-font", layout: "next-font.tsx" },
    { name: "google-link", layout: "google-link.tsx" },
    { name: "system", layout: "system.tsx" },
];
const layoutPath = join(shop, "app", "layout.tsx"), cssPath = join(shop, "app", "globals.css");
const backup = { layout: readFileSync(layoutPath), css: readFileSync(cssPath) };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const med = (xs) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };

const OBSERVE = () => {
    window.__m = { cls: 0, lcp: 0, fcp: 0 };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => { window.__m.lcp = Math.round(l.getEntries().at(-1).startTime); }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === "first-contentful-paint") window.__m.fcp = Math.round(e.startTime); }).observe({ type: "paint", buffered: true });
};

const out = { date: new Date().toISOString().slice(0, 10), runs, throttling: "RTT 150 мс, 1,6 Мбіт/с, CPU ×4, 390×844", results: {} };
const browser = await pw.chromium.launch();
out.chromium = browser.version();
try {
    for (const v of VARIANTS) {
        copyFileSync(here(`../variants/${v.layout}`), layoutPath);
        writeFileSync(cssPath, v.css ? readFileSync(here(`../variants/${v.css}`)) : backup.css);
        execSync("npx next build", { cwd: shop, env, stdio: "pipe" });
        const srv = spawn("npx", ["next", "start", "-p", "3210"], { cwd: shop, env, stdio: "ignore", detached: true });
        await sleep(3000);
        const rs = [];
        for (let r = 0; r <= runs; r++) {            // прогін 0 - прогрів сервера, не рахується
            const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
            const page = await ctx.newPage();
            await page.addInitScript(OBSERVE);
            const cdp = await ctx.newCDPSession(page);
            await cdp.send("Network.enable");
            await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
            await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
            const reqs = {}; let t0;
            cdp.on("Network.requestWillBeSent", (e) => { t0 ??= e.timestamp; reqs[e.requestId] = { url: e.request.url, start: e.timestamp }; });
            cdp.on("Network.loadingFinished", (e) => { if (reqs[e.requestId]) Object.assign(reqs[e.requestId], { end: e.timestamp, bytes: e.encodedDataLength }); });
            await page.goto("http://localhost:3210/", { waitUntil: "load" });
            await sleep(4000);
            const m = await page.evaluate(() => ({ ...window.__m, h1Font: getComputedStyle(document.querySelector("h1")).fontFamily.split(",")[0] }));
            const fonts = Object.values(reqs).filter((x) => /\.woff2|fonts\.googleapis/.test(x.url))
                .map((x) => ({ host: new URL(x.url).host, file: x.url.split("/").pop().slice(0, 40), start: Math.round((x.start - t0) * 1000), end: Math.round((x.end - t0) * 1000), kb: +((x.bytes || 0) / 1024).toFixed(1) }));
            await ctx.close();
            if (r > 0) {
                rs.push({ ...m, fonts });
                console.log(`${v.name.padEnd(12)} run ${r}: FCP ${m.fcp} · LCP ${m.lcp} · CLS ${m.cls.toFixed(3)} · h1 ${m.h1Font} · шрифтів ${fonts.length} / ${fonts.reduce((a, f) => a + f.kb, 0).toFixed(1)} KB до ${Math.max(0, ...fonts.map((f) => f.end))} мс`);
            }
        }
        process.kill(-srv.pid, "SIGTERM"); await sleep(1500);
        const pick = rs[Math.floor(rs.length / 2)];
        out.results[v.name] = { fcp: med(rs.map((x) => x.fcp)), lcp: med(rs.map((x) => x.lcp)), cls: +med(rs.map((x) => x.cls)).toFixed(3),
            h1Font: rs[0].h1Font, fontRequests: rs[0].fonts.length, fontKB: +rs[0].fonts.reduce((a, f) => a + f.kb, 0).toFixed(1),
            fontsDone: med(rs.map((x) => Math.max(0, ...x.fonts.map((f) => f.end)))), fontHosts: [...new Set(rs[0].fonts.map((f) => f.host))],
            waterfall: pick.fonts, runs: rs };
    }
} finally {
    writeFileSync(layoutPath, backup.layout); writeFileSync(cssPath, backup.css);
    await browser.close();
}
writeFileSync(here("../results.json"), JSON.stringify(out, null, 2));
for (const [v, r] of Object.entries(out.results)) console.log(v.padEnd(12), JSON.stringify({ ...r, runs: undefined, waterfall: undefined }));
