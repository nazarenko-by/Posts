// Перевірка поведінки форми без JS у Chromium, Firefox і WebKit (Playwright) + скріншоти станів.
//   node scripts/check.mjs  →  check.json, shots/<браузер>-<крок>.png
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch { pw = require("/opt/npm-tools/node_modules/playwright"); }
const pub = (p) => fileURLToPath(new URL(`../public/${p}`, import.meta.url));
const server = createServer((req, res) => {
  const f = req.url.split("?")[0].slice(1) || "index.html";
  try { const b = readFileSync(pub(f)); res.setHeader("content-type", f.endsWith(".css") ? "text/css" : "text/html; charset=utf-8"); res.end(b); }
  catch { res.statusCode = 404; res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${server.address().port}/`;
mkdirSync(fileURLToPath(new URL("../shots", import.meta.url)), { recursive: true });

const vis = (page, sel) => page.locator(sel).evaluate((e) => e.checkVisibility());
const errVisible = (page, id) => page.locator(`#${id}`).evaluate((e) => e.closest(".field").querySelector(".error")?.checkVisibility() ?? false);
const shot = (page, b, n) => page.locator("form").screenshot({ path: fileURLToPath(new URL(`../shots/${b}-${n}.png`, import.meta.url)) });

const out = { date: new Date().toISOString().slice(0, 10), browsers: {} };
for (const b of ["chromium", "firefox", "webkit"]) {
  const browser = await pw[b].launch(); const page = await browser.newPage({ viewport: { width: 480, height: 760 } });
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(url);
  const r = {};
  r.noErrorsOnLoad = !(await errVisible(page, "email")) && !(await vis(page, ".summary"));
  r.buttonDimmedWhileInvalid = (await page.locator("button").evaluate((e) => getComputedStyle(e).opacity)) === "0.5";
  await shot(page, b, "1-load");
  await page.fill("#email", "bohdan@"); await page.locator("#name").focus(); await page.waitForTimeout(100);
  r.errorAfterBlur = await errVisible(page, "email");
  r.summaryShown = await vis(page, ".summary");
  r.nameNotFlaggedBeforeTouch = !(await errVisible(page, "name"));
  await shot(page, b, "2-email");
  r.addressHidden = !(await vis(page, "#address"));
  await page.check("#courier");
  r.addressShownOnCheck = await vis(page, "#address");
  await page.fill("#email", "bohdan@nby.shop"); await page.locator("#phone").focus(); await page.waitForTimeout(100);
  r.errorGoneWhenFixed = !(await errVisible(page, "email"));
  r.summaryGoneWhenFixed = !(await vis(page, ".summary"));
  // спроба відправити порожню форму - браузер позначає всі невалідні поля
  await page.click("button"); await page.waitForTimeout(200);
  r.submitFlagsAll = (await errVisible(page, "name")) && (await errVisible(page, "phone"));
  r.submitBlocked = page.url() === url;
  await shot(page, b, "3-submit");
  r.errors = errs;
  out.browsers[b] = { version: browser.version(), ...r };
  console.log(b, browser.version(), JSON.stringify(r));
  await browser.close();
}
server.close();
writeFileSync(fileURLToPath(new URL("../check.json", import.meta.url)), JSON.stringify(out, null, 2));
