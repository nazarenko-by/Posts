// Скільки cookies лишає кожен рушій: записати 500 на localhost → одразу / через 3 с / після reload / після перезапуску.
import { createServer } from "node:http"; import { readFileSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
import pw from "playwright";
const html = readFileSync(new URL("../public/index.html", import.meta.url));
const server = createServer((_, res) => { res.setHeader("content-type", "text/html; charset=utf-8"); res.end(html); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
for (const b of ["chromium", "firefox", "webkit"]) {
  const dir = mkdtempSync(join(tmpdir(), "p-"));
  let ctx = await pw[b].launchPersistentContext(dir, { headless: true });
  let page = ctx.pages()[0] || await ctx.newPage();
  const u = `http://localhost:${server.address().port}/`;
  await page.goto(u);
  const now = await page.evaluate(async () => { for (let i = 0; i < 500; i++) document.cookie = `k${i}=v${i}; path=/; max-age=3600`; return document.cookie.split("; ").length; });
  await page.waitForTimeout(3000);
  const later = await page.evaluate(() => document.cookie.split("; ").length);
  await page.reload();
  const reload = await page.evaluate(() => document.cookie.split("; ").length);
  const api = (await ctx.cookies()).length;
  await ctx.close();
  ctx = await pw[b].launchPersistentContext(dir, { headless: true }); page = ctx.pages()[0] || await ctx.newPage(); await page.goto(u);
  const restart = await page.evaluate(() => document.cookie ? document.cookie.split("; ").length : 0);
  await ctx.close();
  console.log(b, { now, later, reload, api, restart });
}
server.close();
