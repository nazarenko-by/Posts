// UaSitesWeight — вага, запити, JS, LCP трьох публічних сайтів (головна + одна внутрішня).
// Chromium (Playwright), мобільний профіль 390×844, CPU ×4, мережа без емуляції (реальна, з датацентру), холодний кеш.
import { chromium } from "playwright";
import fs from "fs";

const SITES = [
  { site: "Дія", root: "diia.gov.ua", pages: ["https://diia.gov.ua/", "https://diia.gov.ua/services/reyestraciya-fop"] },
  { site: "Нова пошта", root: "novaposhta.ua", pages: ["https://novaposhta.ua/", "https://novaposhta.ua/shipping-cost"] },
  { site: "monobank", root: "monobank.ua", pages: ["https://monobank.ua/", "https://monobank.ua/deposit"] },
];
const RUNS = +(process.env.RUNS || 5);
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Mobile Safari/537.36";
// Трекери й реклама - за доменом (аналітика, пікселі, теплові карти, email-маркетинг).
const TRACKER = /(googletagmanager|google-analytics|analytics\.google|doubleclick|googleadservices|adservice\.google|www\.google\.com|facebook\.(net|com)|tiktok|clarity\.ms|licdn|linkedin|esputnik|cloudflareinsights)/;
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const kb = (b) => +(b / 1024).toFixed(1);

const INIT = () => {
  window.__m = { lcp: 0, fcp: 0, cls: 0, tbt: 0, lcpTag: "" };
  new PerformanceObserver((l) => { const e = l.getEntries().at(-1); window.__m.lcp = Math.round(e.startTime); window.__m.lcpTag = e.element ? e.element.tagName + (e.url ? " img" : "") : (e.url ? "img" : ""); }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === "first-contentful-paint") window.__m.fcp = Math.round(e.startTime); }).observe({ type: "paint", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.tbt += Math.max(0, e.duration - 50); }).observe({ type: "longtask", buffered: true });
};

async function one(browser, url, root, withCoverage) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: UA, locale: "uk-UA" });
  const page = await ctx.newPage();
  await page.addInitScript(INIT);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const reqs = new Map();
  cdp.on("Network.requestWillBeSent", (e) => { if (!reqs.has(e.requestId)) reqs.set(e.requestId, { url: e.request.url, type: e.type, bytes: 0, decoded: 0 }); });
  cdp.on("Network.responseReceived", (e) => { const r = reqs.get(e.requestId); if (r) { r.type = e.type; r.status = e.response.status; r.mime = e.response.mimeType; } });
  cdp.on("Network.dataReceived", (e) => { const r = reqs.get(e.requestId); if (r) r.decoded += e.dataLength; });
  cdp.on("Network.loadingFinished", (e) => { const r = reqs.get(e.requestId); if (r) r.bytes = e.encodedDataLength; });
  if (withCoverage) await page.coverage.startJSCoverage({ resetOnNavigation: false, reportAnonymousScripts: false });
  const t0 = Date.now();
  await page.goto(url, { waitUntil: "load", timeout: 90000 });
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(6000); // трекери, ліниві чанки
  const m = await page.evaluate(() => ({ ...window.__m, dom: document.getElementsByTagName("*").length }));
  let cov = null;
  if (withCoverage) {
    const entries = await page.coverage.stopJSCoverage();
    let total = 0, used = 0;
    const by = {};
    for (const e of entries) {
      if (!e.source) continue;
      const len = e.source.length; total += len;
      const ranges = [];
      for (const fn of e.functions) for (const r of fn.ranges) ranges.push(r);
      // count bytes с count>0 по вкладених діапазонах: розмітка
      const mark = new Uint8Array(len);
      for (const fn of e.functions) for (const r of fn.ranges) mark.fill(r.count > 0 ? 1 : 0, r.startOffset, Math.min(len, r.endOffset));
      let u = 0; for (let i = 0; i < len; i++) u += mark[i];
      used += u;
      const host = new URL(e.url).host; by[host] = by[host] || { total: 0, used: 0 }; by[host].total += len; by[host].used += u;
    }
    cov = { totalKB: kb(total), usedKB: kb(used), unusedPct: Math.round(100 * (1 - used / total)), byHost: Object.fromEntries(Object.entries(by).map(([h, v]) => [h, { totalKB: kb(v.total), unusedPct: Math.round(100 * (1 - v.used / v.total)) }])) };
  }
  await ctx.close();
  const list = [...reqs.values()].filter((r) => r.url.startsWith("http"));
  const first = (u) => { const h = new URL(u).host; return h === root || h.endsWith("." + root); };
  const sum = (f) => list.filter(f).reduce((a, r) => a + r.bytes, 0);
  const types = {};
  for (const r of list) { const t = r.type || "Other"; types[t] = types[t] || { n: 0, bytes: 0, decoded: 0 }; types[t].n++; types[t].bytes += r.bytes; types[t].decoded += r.decoded; }
  const isTr = (r) => TRACKER.test(new URL(r.url).host);
  const tracker = { requests: list.filter(isTr).length, kb: kb(sum(isTr)), jsKB: kb(list.filter((r) => isTr(r) && r.type === "Script").reduce((a, r) => a + r.bytes, 0)), hosts: [...new Set(list.filter(isTr).map((r) => new URL(r.url).host))].length };
  const top = [...list].sort((a, b) => b.bytes - a.bytes).slice(0, 6).map((r) => ({ url: r.url.slice(0, 140), type: r.type, kb: kb(r.bytes) }));
  const hosts = [...new Set(list.map((r) => new URL(r.url).host))];
  return {
    loadMs, ...m, cls: +m.cls.toFixed(3), tbt: Math.round(m.tbt),
    requests: list.length, totalKB: kb(sum(() => true)), firstPartyKB: kb(sum((r) => first(r.url))), thirdPartyKB: kb(sum((r) => !first(r.url))),
    thirdPartyRequests: list.filter((r) => !first(r.url)).length, hosts: hosts.length, thirdHosts: hosts.filter((h) => !(h === root || h.endsWith("." + root))),
    types: Object.fromEntries(Object.entries(types).map(([t, v]) => [t, { n: v.n, kb: kb(v.bytes), decodedKB: kb(v.decoded) }])),
    cov, tracker, top,
  };
}

async function framework(browser, url) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, userAgent: UA, locale: "uk-UA" });
  const p = await ctx.newPage();
  const resp = await p.goto(url, { waitUntil: "load", timeout: 90000 });
  await p.waitForTimeout(3000);
  const h = resp.headers();
  const f = await p.evaluate(() => {
    const app = [...document.querySelectorAll("*")].find((e) => e.__vue_app__);
    return {
      vue: app?.__vue_app__?.version || null,
      nuxt: !!(window.__NUXT__ || window.useNuxtApp || document.getElementById("__nuxt")),
      nuxtVer: window.__NUXT__?.config?.public ? "3+" : null,
      react: !!document.querySelector("#__next, [data-reactroot]"),
      jquery: window.jQuery?.fn?.jquery || null,
      october: !!document.querySelector('script[src*="/combine/"], script[src*="/plugins/"]'),
      htmlKB: +(document.documentElement.outerHTML.length / 1024).toFixed(1),
    };
  });
  await ctx.close();
  return { ...f, server: h["server"] || null, poweredBy: h["x-powered-by"] || null, cache: h["cf-cache-status"] || h["x-cache"] || null };
}

const browser = await chromium.launch();
const out = { date: new Date().toISOString().slice(0, 10), chromium: browser.version(), runs: RUNS, profile: "390×844 mobile, DPR 3, CPU ×4, мережа реальна (датацентр), кеш вимкнено", pages: [] };
for (const s of SITES) for (const url of s.pages) {
  const fw = await framework(browser, url);
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    const r = await one(browser, url, s.root, i === 0);
    console.log(`${url} #${i}: tr ${r.tracker.requests}/${r.tracker.kb} KB (js ${r.tracker.jsKB}) · ${r.requests} req · ${r.totalKB} KB (3p ${r.thirdPartyKB}) · JS ${r.types.Script?.kb ?? 0} KB · LCP ${r.lcp} · TBT ${r.tbt} · CLS ${r.cls}${r.cov ? ` · unused JS ${r.cov.unusedPct}%` : ""}`);
    runs.push(r);
  }
  const pick = (k) => med(runs.map((r) => r[k]));
  const jsKB = med(runs.map((r) => r.types.Script?.kb ?? 0)), jsDec = med(runs.map((r) => r.types.Script?.decodedKB ?? 0));
  out.pages.push({ site: s.site, url, framework: fw,
    median: { requests: pick("requests"), totalKB: pick("totalKB"), firstPartyKB: pick("firstPartyKB"), thirdPartyKB: pick("thirdPartyKB"), thirdPartyRequests: pick("thirdPartyRequests"), hosts: pick("hosts"), jsKB, jsDecodedKB: jsDec, fcp: pick("fcp"), lcp: pick("lcp"), tbt: pick("tbt"), cls: pick("cls"), dom: pick("dom"), loadMs: pick("loadMs") },
    tracker: { requests: med(runs.map((r) => r.tracker.requests)), kb: med(runs.map((r) => r.tracker.kb)), jsKB: med(runs.map((r) => r.tracker.jsKB)), hosts: med(runs.map((r) => r.tracker.hosts)) },
    imagesKB: med(runs.map((r) => r.types.Image?.kb ?? 0)), mediaKB: med(runs.map((r) => r.types.Media?.kb ?? 0)), top: runs[0].top,
    coverage: runs[0].cov, thirdHosts: runs[0].thirdHosts, types: runs[0].types, runs });
}
await browser.close();
fs.writeFileSync("results.json", JSON.stringify(out, null, 2));
