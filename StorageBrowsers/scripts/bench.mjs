// StorageBrowsers - той самий замір, що в StorageSpeed (#242), у трьох рушіях: Chromium, Firefox і WebKit (Playwright).
//   node scripts/bench.mjs  →  results.json
// 1) localStorage, IndexedDB «транзакція на ключ» і «одна транзакція» - 10 000 ключів, 5 запусків.
// 2) cookies - серія 250 / 500 / 1 000 / 2 000 / 4 000 записів, 3 запуски (10 000 у WebKit не дочекатись - див. README).
// Кожен запуск - новий браузер із чистим профілем на диску; браузери чергуються (interleaving).
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir, cpus } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let pw, pwPkg;
try { pw = require("playwright"); pwPkg = require("playwright/package.json"); }
catch { pw = require("/opt/npm-tools/node_modules/playwright"); pwPkg = require("/opt/npm-tools/node_modules/playwright/package.json"); }
const BROWSERS = ["chromium", "firefox", "webkit"];
const N = 10000, RUNS = 5, COOKIE_NS = [250, 500, 1000, 2000, 4000], COOKIE_RUNS = 3;

const html = readFileSync(fileURLToPath(new URL("../public/index.html", import.meta.url)));
const server = createServer((_, res) => { res.setHeader("content-type", "text/html; charset=utf-8"); res.end(html); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = `http://localhost:${server.address().port}/`;

const versions = {};
async function inBrowser(b, fn) {
    const dir = mkdtempSync(join(tmpdir(), `storage-${b}-`));
    const ctx = await pw[b].launchPersistentContext(dir, { headless: true });
    versions[b] = ctx.browser()?.version() ?? versions[b];
    const page = ctx.pages()[0] || (await ctx.newPage());
    page.setDefaultTimeout(600000);
    await page.goto(url);
    try { return await fn(page); } finally { await ctx.close(); rmSync(dir, { recursive: true, force: true }); }
}

const main = Object.fromEntries(BROWSERS.map((b) => [b, []]));
for (let r = 0; r < RUNS; r++) for (const b of BROWSERS) {
    const res = await inBrowser(b, async (page) => {
        const out = {};
        for (const c of ["localStorage", "idbEach", "idbBatch"]) out[c] = await page.evaluate(([c, n]) => runOne(c, n), [c, N]);
        out.ua = await page.evaluate(() => navigator.userAgent);
        return out;
    });
    main[b].push(res);
    console.log(`${b} #${r + 1}: ls ${res.localStorage.writeMs.toFixed(0)} · idbEach ${res.idbEach.writeMs.toFixed(0)} · idbBatch ${res.idbBatch.writeMs.toFixed(0)} ms`);
}

const cookies = Object.fromEntries(BROWSERS.map((b) => [b, {}]));
for (let r = 0; r < COOKIE_RUNS; r++) for (const n of COOKIE_NS) for (const b of BROWSERS) {
    const res = await inBrowser(b, (page) => page.evaluate((n) => runOne("cookies", n), n));
    (cookies[b][n] ??= []).push(res);
    console.log(`${b} cookies ${n} #${r + 1}: write ${res.writeMs.toFixed(0)} + first read ${res.firstReadMs.toFixed(0)} ms, stored ${res.stored}`);
}
server.close();

const med = (xs) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const out = { date: new Date().toISOString().slice(0, 10), n: N, runs: RUNS, cookieRuns: COOKIE_RUNS, cpus: cpus().length, playwright: pwPkg.version, browsers: {} };
for (const b of BROWSERS) {
    const cases = {};
    for (const k of ["localStorage", "idbEach", "idbBatch"]) {
        const f = (m) => +med(main[b].map((a) => a[k][m])).toFixed(1);
        cases[k] = { writeMs: f("writeMs"), syncMs: f("syncMs"), readMs: f("readMs"), stored: med(main[b].map((a) => a[k].stored)), allWrite: main[b].map((a) => +a[k].writeMs.toFixed(1)) };
    }
    const cs = {};
    for (const n of COOKIE_NS) {
        const xs = cookies[b][n];
        cs[n] = { writeMs: +med(xs.map((x) => x.writeMs)).toFixed(1), firstReadMs: +med(xs.map((x) => x.firstReadMs)).toFixed(1),
            totalMs: +med(xs.map((x) => x.writeMs + x.firstReadMs)).toFixed(1), stored: med(xs.map((x) => x.stored)) };
    }
    out.browsers[b] = { version: versions[b], ua: main[b][0].ua, cases, cookies: cs };
    console.log(b, versions[b]); console.table(cases); console.table(cs);
}
writeFileSync(fileURLToPath(new URL("../results.json", import.meta.url)), JSON.stringify(out, null, 2));
