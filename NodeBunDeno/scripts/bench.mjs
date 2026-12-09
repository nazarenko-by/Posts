// Node, Bun чи Deno: той самий API магазину (GET /api/products?page=1, JSON каталогу ~4 KB, як у #254).
//   node scripts/bench.mjs [runs=3] [seconds=5]  →  results.json
// Два варіанти коду на кожному рантаймі:
//   node:http  - servers/node-http.js без змін (у Bun і Deno - через сумісність із Node);
//   Hono       - той самий servers/app.js на рідному сервері рантайму (@hono/node-server / Bun.serve / Deno.serve).
// Машина з 2 ядрами: сервер на ядрі 0, autocannon на ядрі 1 (taskset). Сервери чергуються, медіана з runs.
// Холодний старт: від spawn до першої відповіді 200 (опитування кожні 2 мс), 10 разів на варіант, медіана.
// Пам'ять: VmRSS процесу сервера одразу після старту і після навантаження (100 з'єднань).
import { spawn, execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const runs = Number(process.argv[2] || 3);
const seconds = Number(process.argv[3] || 5);
const NODE = process.env.NODE_BIN || process.execPath;
const BUN = process.env.BUN_BIN || here("../node_modules/.bin/bun");
const DENO = process.env.DENO_BIN || here("../node_modules/.bin/deno");
const SRV = (f) => here(`../servers/${f}`);
const VARIANTS = {
    "node:http · Node": [NODE, [SRV("node-http.js")]],
    "node:http · Bun": [BUN, [SRV("node-http.js")]],
    "node:http · Deno": [DENO, ["run", "-A", SRV("node-http.js")]],
    "Hono · Node": [NODE, [SRV("hono-node.js")]],
    "Hono · Bun": [BUN, [SRV("hono-bun.js")]],
    "Hono · Deno": [DENO, ["run", "-A", SRV("hono-deno.js")]],
};
const CONNS = [10, 100];
const PORT = 3100;
const url = `http://127.0.0.1:${PORT}/api/products?page=1`;

const start = (bin, args) => spawn("taskset", ["-c", "0", bin, ...args], { env: { ...process.env, PORT: String(PORT) }, stdio: "ignore" });
const rssMB = (pid) => { try { return +(Number(/VmRSS:\s+(\d+)/.exec(readFileSync(`/proc/${pid}/status`, "utf8"))[1]) / 1024).toFixed(1); } catch { return null; } };
async function waitReady(t0, limit = 10000) {
    while (performance.now() - t0 < limit) {
        try { const r = await fetch(url); if (r.ok) { await r.arrayBuffer(); return performance.now() - t0; } } catch {}
        await sleep(2);
    }
    throw new Error("server did not start");
}
const stop = async (p) => { p.kill(); await new Promise((r) => p.once("exit", r)); await sleep(300); };
function cannon(c, d) {
    const out = execFileSync("taskset", ["-c", "1", here("../node_modules/.bin/autocannon"), "-c", String(c), "-d", String(d), "-j", url],
        { encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] });
    const j = JSON.parse(out);
    return { rps: Math.round(j.requests.average), p50: j.latency.p50, p99: j.latency.p99, errors: j.errors + j.non2xx };
}
const med = (xs) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];

// прогрів кешу ОС і кешу модулів Deno - по одному запуску
for (const [bin, args] of Object.values(VARIANTS)) { const p = start(bin, args); await waitReady(performance.now(), 30000); await stop(p); }

const cold = {};
for (let i = 0; i < 10; i++) for (const [name, [bin, args]] of Object.entries(VARIANTS)) {
    const t0 = performance.now(); const p = start(bin, args);
    const ms = await waitReady(t0);
    (cold[name] ??= { ms: [], rss: [] }).ms.push(+ms.toFixed(1));
    cold[name].rss.push(rssMB(p.pid));
    await stop(p);
}
for (const [n, v] of Object.entries(cold)) console.log(`cold ${n.padEnd(18)} ${med(v.ms)} ms · RSS ${med(v.rss)} MB`);

const raw = {};
for (let r = 0; r < runs; r++) for (const [name, [bin, args]] of Object.entries(VARIANTS)) {
    const p = start(bin, args); await waitReady(performance.now());
    for (const c of CONNS) {
        cannon(c, 2);
        const m = cannon(c, seconds);
        if (c === 100) m.rssMB = rssMB(p.pid);
        ((raw[name] ??= {})[c] ??= []).push(m);
        console.log(`${name.padEnd(18)} c=${String(c).padStart(3)} run ${r + 1}: ${m.rps} req/s · p99 ${m.p99} ms · errors ${m.errors}${m.rssMB ? ` · RSS ${m.rssMB} MB` : ""}`);
    }
    await stop(p);
}

const ver = (bin, args) => execFileSync(bin, args, { encoding: "utf8" }).split("\n")[0].trim();
const pkg = (p) => JSON.parse(readFileSync(here(`../node_modules/${p}/package.json`), "utf8")).version;
const out = {
    date: new Date().toISOString().slice(0, 10), cpus: cpus().length, runs, seconds,
    versions: { node: ver(NODE, ["--version"]), bun: ver(BUN, ["--version"]), deno: ver(DENO, ["--version"]), hono: pkg("hono"), "@hono/node-server": pkg("@hono/node-server"), autocannon: pkg("autocannon") },
    cold: Object.fromEntries(Object.entries(cold).map(([n, v]) => [n, { ms: med(v.ms), rssMB: med(v.rss), all: v.ms }])),
    results: {},
};
for (const name of Object.keys(VARIANTS)) out.results[name] = Object.fromEntries(CONNS.map((c) => [c, {
    rps: med(raw[name][c].map((x) => x.rps)), p50: med(raw[name][c].map((x) => x.p50)), p99: med(raw[name][c].map((x) => x.p99)),
    ...(c === 100 ? { rssMB: med(raw[name][c].map((x) => x.rssMB)) } : {}),
    errors: raw[name][c].reduce((a, x) => a + x.errors, 0), all: raw[name][c].map((x) => x.rps) }]));
console.log(JSON.stringify({ cold: out.cold, results: out.results }, null, 1));
writeFileSync(here("../results.json"), JSON.stringify(out, null, 2));
