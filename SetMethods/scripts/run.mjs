// Прогін bench.js у Chromium, Firefox і WebKit (Playwright), 3 запуски на браузер (новий браузер щоразу), медіана.
//   node scripts/run.mjs → results.json
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch { pw = require("/opt/npm-tools/node_modules/playwright"); }
const pub = (p) => fileURLToPath(new URL(`../public/${p}`, import.meta.url));
const server = createServer((req, res) => { const f = req.url.slice(1) || "index.html"; try { const b = readFileSync(pub(f)); res.setHeader("content-type", f.endsWith(".js") ? "text/javascript" : "text/html; charset=utf-8"); res.end(b); } catch { res.statusCode = 404; res.end(); } });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${server.address().port}/`;
const SIZES = [1000, 10000, 100000], SLOW = 10000, RUNS = Number(process.env.RUNS || 3);
const all = {}, versions = {};
for (let r = 0; r < RUNS; r++) for (const b of ["chromium", "firefox", "webkit"]) {
  const browser = await pw[b].launch(); versions[b] = browser.version();
  const page = await browser.newPage(); page.setDefaultTimeout(600000);
  await page.goto(url);
  const res = await page.evaluate(([s, slow]) => window.runBench(s, slow), [SIZES, SLOW]);
  (all[b] ??= []).push(res); console.log(b, r, JSON.stringify(res));
  await browser.close();
}
server.close();
const med = (xs) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const out = { date: new Date().toISOString().slice(0, 10), unit: "мс на один виклик", sizes: SIZES, versions, results: {} };
for (const [b, runs] of Object.entries(all)) {
  out.results[b] = {};
  for (const op of Object.keys(runs[0])) for (const v of Object.keys(runs[0][op])) for (const n of Object.keys(runs[0][op][v]))
    ((out.results[b][op] ??= {})[v] ??= {})[n] = med(runs.map((x) => x[op][v][n]));
}
writeFileSync("results.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(out.results, null, 1));
