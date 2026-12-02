// fetch + useEffect, SWR і TanStack Query (за замовчуванням і зі staleTime 30 с) - один і той самий сценарій покупця.
//   node scripts/bench.mjs [runs=3]  →  results.json
// Кожен варіант збирається окремо (vite build, одна точка входу), щоб порахувати вагу бібліотеки.
// Сценарій (Chromium, Playwright), між кроками 3 с - як у живої людини:
//   1) відкрити каталог (каталог і шапка обидва читають /api/products); 2) відкрити товар 1; 3) «Назад» до каталогу;
//   4) знову товар 1; 5) перейти на іншу вкладку й повернутися (visibilitychange + focus).
// Міряємо: кількість запитів до API і їхні моменти (для waterfall), KB відповідей, скільки мс показує «Завантаження…»
// після «Назад» і після повторного відкриття товару.
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { start } from "./server.mjs";

const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch { pw = require("/opt/npm-tools/node_modules/playwright"); }
const root = fileURLToPath(new URL("..", import.meta.url));
const runs = Number(process.argv[2] || 3);
const VARIANTS = ["fetch", "swr", "tanstack", "tanstack-stale"];
const PAUSE = 3000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const med = (xs) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];

const out = { date: new Date().toISOString().slice(0, 10), runs, versions: {}, results: {} };
for (const p of ["react", "swr", "@tanstack/react-query", "vite"]) out.versions[p] = JSON.parse(readFileSync(join(root, "node_modules", p, "package.json"))).version;

const browser = await pw.chromium.launch();
out.versions.chromium = browser.version();
let port = 4300;
for (const v of VARIANTS) {
    const dist = join(root, "dist-bench", v);
    rmSync(dist, { recursive: true, force: true });
    await build({ root, logLevel: "silent", plugins: [react()], build: { outDir: dist, emptyOutDir: true, rollupOptions: { input: join(root, `${v}.html`) } } });
    const js = readdirSync(join(dist, "assets")).filter((f) => f.endsWith(".js")).map((f) => readFileSync(join(dist, "assets", f)));
    const jsGzipKB = +(js.reduce((a, b) => a + gzipSync(b).length, 0) / 1024).toFixed(1);
    // HTML лежить як <v>.html - віддаємо його як index.html
    writeFileSync(join(dist, "index.html"), readFileSync(join(dist, `${v}.html`)));

    const rs = [];
    for (let r = 0; r < runs; r++) {
        const { log, server, t0 } = start(dist, ++port);
        const page = await browser.newPage();
        const mark = (name) => ({ name, at: Math.round(performance.now() - t0) });
        const steps = [];
        const loadingMs = async (action) => {
            const s = performance.now();
            await action();
            await page.waitForSelector('[data-testid="loading"]', { state: "detached", timeout: 5000 }).catch(() => {});
            return Math.round(performance.now() - s);
        };
        steps.push(mark("каталог"));
        await page.goto(`http://localhost:${port}/`);
        await page.waitForSelector('[data-testid="catalog"]');
        await sleep(PAUSE);
        steps.push(mark("товар"));
        await page.click('[data-testid="p-1"]'); await page.waitForSelector('[data-testid="product"]');
        await sleep(PAUSE);
        steps.push(mark("назад"));
        const backMs = await loadingMs(async () => { await page.goBack(); await page.waitForSelector('[data-testid="catalog"], [data-testid="loading"]'); });
        await page.waitForSelector('[data-testid="catalog"]');
        await sleep(PAUSE);
        steps.push(mark("знову товар"));
        const againMs = await loadingMs(async () => { await page.click('[data-testid="p-1"]'); await page.waitForSelector('[data-testid="product"], [data-testid="loading"]'); });
        await page.waitForSelector('[data-testid="product"]');
        await sleep(PAUSE);
        steps.push(mark("інша вкладка"));
        await page.evaluate(() => {
            const set = (s) => Object.defineProperty(document, "visibilityState", { value: s, configurable: true });
            // бібліотеки слухають по-різному: SWR - document і focus на window, TanStack Query - visibilitychange на window
            const fire = () => { document.dispatchEvent(new Event("visibilitychange")); dispatchEvent(new Event("visibilitychange")); };
            set("hidden"); fire(); dispatchEvent(new Event("blur"));
            set("visible"); fire(); dispatchEvent(new Event("focus"));
        });
        await sleep(PAUSE);
        steps.push(mark("кінець"));
        await page.close(); server.close();
        rs.push({ requests: log.map((e) => ({ ...e })), steps, backMs, againMs,
            apiKB: +(log.reduce((a, e) => a + (e.bytes || 0), 0) / 1024).toFixed(1) });
        console.log(`${v.padEnd(15)} run ${r + 1}: ${log.length} запитів · ${rs.at(-1).apiKB} KB · назад ${backMs} мс · знову товар ${againMs} мс`);
    }
    out.results[v] = { jsGzipKB, requests: med(rs.map((x) => x.requests.length)), apiKB: med(rs.map((x) => x.apiKB)),
        backMs: med(rs.map((x) => x.backMs)), againMs: med(rs.map((x) => x.againMs)), runs: rs };
}
await browser.close();
writeFileSync(join(root, "results.json"), JSON.stringify(out, null, 2));
for (const [v, r] of Object.entries(out.results)) console.log(v.padEnd(15), `JS ${r.jsGzipKB} KB gzip · ${r.requests} запитів · ${r.apiKB} KB API · назад ${r.backMs} мс · знову товар ${r.againMs} мс`);
