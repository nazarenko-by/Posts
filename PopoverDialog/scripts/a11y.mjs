// Поведінкові перевірки модалки в Chromium, Firefox і WebKit (Playwright): native.html (<dialog> без JS) і radix.html.
//   node scripts/a11y.mjs  →  a11y.json
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch { pw = require("/opt/npm-tools/node_modules/playwright"); }
const pub = (p) => fileURLToPath(new URL(`../public/${p}`, import.meta.url));
const server = createServer((req, res) => {
  const f = req.url.split("?")[0].slice(1) || "native.html";
  try { const b = readFileSync(pub(f)); res.setHeader("content-type", f.endsWith(".js") ? "text/javascript" : f.endsWith(".css") ? "text/css" : "text/html; charset=utf-8"); res.end(b); }
  catch { res.statusCode = 404; res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/`;

const DLG = { "native.html": "dialog", "popover.html": "[popover]", "radix.html": "[role=dialog]" };
const inside = (sel) => `(() => { const d = document.querySelector(${JSON.stringify(sel)}); return !!d && d.contains(document.activeElement); })()`;
const isOpen = (sel) => `(() => { const d = document.querySelector(${JSON.stringify(sel)}); return !!d && d.checkVisibility(); })()`;

async function check(page, file) {
  const sel = DLG[file];
  const r = {};
  await page.goto(base + file); await page.waitForLoadState("networkidle");
  await page.focus("#trigger"); await page.keyboard.press("Enter"); await page.waitForTimeout(300);
  r.opens = await page.evaluate(isOpen(sel));
  r.focusMovesIn = await page.evaluate(inside(sel));
  // Tab ×8: чи потрапляє фокус на елементи сторінки поза модалкою (#bg, #trigger)?
  // Вихід у панель браузера (activeElement = body) - не порушення: сторінка за модалкою недоступна.
  let toPage = false, toBrowser = false;
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab"); await page.waitForTimeout(30);
    const w = await page.evaluate((s) => { const a = document.activeElement, d = document.querySelector(s); return d && d.contains(a) ? "in" : (!a || a === document.body || a === document.documentElement) ? "browser" : "page"; }, sel);
    if (w === "page") toPage = true; if (w === "browser") toBrowser = true;
  }
  r.focusNeverReachesPage = !toPage;
  r.focusCyclesOnlyInside = !toPage && !toBrowser;
  // повернути фокус у модалку, якщо він пішов у панель браузера
  if (!(await page.evaluate(inside(sel)))) await page.locator(sel).locator("input").first().focus();
  // фон недоступний: клік у місце кнопки фону не має її натиснути
  await page.evaluate(() => { window.__bg = 0; document.querySelector("#bg").addEventListener("click", () => window.__bg++); });
  const bgBox = await page.locator("#bg").boundingBox();
  await page.mouse.click(bgBox.x + 5, bgBox.y + 5);
  await page.waitForTimeout(300);
  r.backgroundNotClickable = (await page.evaluate(() => window.__bg)) === 0;
  r.closesOnBackdropClick = !(await page.evaluate(isOpen(sel)));
  // знову відкрити, щоб перевірити Esc і повернення фокусу
  if (!(await page.evaluate(isOpen(sel)))) { await page.focus("#trigger"); await page.keyboard.press("Enter"); await page.waitForTimeout(300); }
  r.scrollLocked = await page.evaluate(() => getComputedStyle(document.documentElement).overflow === "hidden" || getComputedStyle(document.body).overflow === "hidden");
  r.ariaRoleDialog = await page.evaluate((s) => { const d = document.querySelector(s); return d.tagName === "DIALOG" || d.getAttribute("role") === "dialog"; }, sel);
  r.ariaSnapshot = (await page.locator("body").ariaSnapshot()).split("\n").filter((l) => /dialog/.test(l)).join(" | ");
  await page.keyboard.press("Escape"); await page.waitForTimeout(300);
  r.escCloses = !(await page.evaluate(isOpen(sel)));
  r.focusReturns = await page.evaluate(() => document.activeElement?.id === "trigger");
  return r;
}

const out = { date: new Date().toISOString().slice(0, 10), playwright: require("/opt/npm-tools/node_modules/playwright/package.json").version, browsers: {} };
for (const b of ["chromium", "firefox", "webkit"]) {
  const browser = await pw[b].launch();
  out.browsers[b] = { version: browser.version(), pages: {} };
  for (const f of ["native.html", "popover.html", "radix.html"]) {
    const page = await browser.newPage();
    const errs = []; page.on("pageerror", (e) => errs.push(e.message));
    out.browsers[b].pages[f] = { ...(await check(page, f)), errors: errs };
    console.log(b, f, JSON.stringify(out.browsers[b].pages[f]));
    await page.close();
  }
  await browser.close();
}
server.close();
writeFileSync(fileURLToPath(new URL("../a11y.json", import.meta.url)), JSON.stringify(out, null, 2));
