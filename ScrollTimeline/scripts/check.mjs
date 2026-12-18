// 1) Коректність CSS-індикатора в Chromium, Firefox і WebKit: масштаб смуги при прокрутці на 0/25/50/75/100%.
// 2) Головний потік (Chromium, CPU ×4): скільки разів спрацював scroll-слухач і скільки часу пішло на JS за 60 кроків колесом.
//   node scripts/check.mjs → check.json
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch { pw = require("/opt/npm-tools/node_modules/playwright"); }
const server = createServer((req, res) => { const f = req.url.slice(1) || "index.html"; try { const b = readFileSync(new URL(`../public/${f}`, import.meta.url)); res.setHeader("content-type", "text/html; charset=utf-8"); res.end(b); } catch { res.statusCode = 404; res.end(); } });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/`;
const out = { date: new Date().toISOString().slice(0, 10), correctness: {}, mainThread: {} };

for (const b of ["chromium", "firefox", "webkit"]) {
  const browser = await pw[b].launch(); const page = await browser.newPage({ viewport: { width: 480, height: 800 } });
  await page.goto(base);
  const r = await page.evaluate(async () => {
    const supported = CSS.supports("animation-timeline: scroll()");
    const bar = document.querySelector(".bar.css");
    const max = document.documentElement.scrollHeight - innerHeight;
    const pts = [];
    for (const f of [0, 0.25, 0.5, 0.75, 1]) {
      scrollTo(0, Math.round(max * f));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const m = getComputedStyle(bar).transform;
      const sx = m === "none" ? null : +new DOMMatrix(m).a.toFixed(3);
      pts.push({ scroll: f, scaleX: sx, visible: bar.checkVisibility() });
    }
    return { supported, pts };
  });
  out.correctness[b] = { version: browser.version(), ...r };
  console.log(b, browser.version(), JSON.stringify(r));
  await browser.close();
}

const browser = await pw.chromium.launch();
for (const variant of ["css-only", "js-only"]) {
  const runs = [];
  for (let k = 0; k < 5; k++) {
    const page = await browser.newPage({ viewport: { width: 480, height: 800 } });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Performance.enable");
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.goto(base + variant + ".html"); await page.waitForTimeout(300);
    await page.mouse.move(240, 400);
    const m0 = Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
    for (let i = 0; i < 60; i++) { await page.mouse.wheel(0, 100); await page.waitForTimeout(16); }
    await page.waitForTimeout(300);
    const m1 = Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
    runs.push({ scriptMs: +((m1.ScriptDuration - m0.ScriptDuration) * 1000).toFixed(1), calls: await page.evaluate(() => window.__jsCalls ?? 0), scrollY: await page.evaluate(() => scrollY) });
    await page.close();
  }
  const med = (a) => a.slice().sort((x, y) => x - y)[2];
  out.mainThread[variant] = { scriptMs: med(runs.map((r) => r.scriptMs)), calls: med(runs.map((r) => r.calls)), runs };
  console.log(variant, JSON.stringify(out.mainThread[variant]));
}
out.mainThread.chromium = browser.version();
await browser.close(); server.close();
writeFileSync("check.json", JSON.stringify(out, null, 2));
