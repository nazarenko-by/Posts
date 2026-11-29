// Запитів на секунду: node:http, Express, Fastify (з і без схеми відповіді), Hono - на JSON-каталозі NBY Shop (~4 KB).
//   node scripts/bench.mjs [runs=3] [seconds=5]  →  results.json
// Машина з 2 ядрами: сервер прив'язаний до ядра 0, autocannon - до ядра 1 (taskset), щоб не відбирали CPU одне в одного.
// Для кожного рівня одночасних з'єднань: 2 с прогріву, потім заміри; сервери чергуються; беремо медіану з runs.
import { spawn, execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const runs = Number(process.argv[2] || 3);
const seconds = Number(process.argv[3] || 5);
const SERVERS = ["node-http", "express", "fastify", "fastify-schema", "hono"];
const CONNS = [1, 10, 50, 100];
const PORT = 3100;
const url = `http://127.0.0.1:${PORT}/api/products?page=1`;

function cannon(c, d) {
    const out = execFileSync("taskset", ["-c", "1", here("../node_modules/.bin/autocannon"), "-c", String(c), "-d", String(d), "-j", url],
        { encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] });
    const j = JSON.parse(out);
    return { rps: Math.round(j.requests.average), p50: j.latency.p50, p99: j.latency.p99, errors: j.errors + j.non2xx };
}

const raw = {};
for (let r = 0; r < runs; r++) for (const s of SERVERS) {
    const srv = spawn("taskset", ["-c", "0", process.execPath, here(`../servers/${s}.js`)], { env: { ...process.env, PORT: String(PORT) }, stdio: "ignore" });
    await sleep(1200);
    for (const c of CONNS) {
        cannon(c, 2); // прогрів
        const m = cannon(c, seconds);
        ((raw[s] ??= {})[c] ??= []).push(m);
        console.log(`${s.padEnd(15)} c=${String(c).padStart(3)} run ${r + 1}: ${m.rps} req/s · p50 ${m.p50} ms · p99 ${m.p99} ms · errors ${m.errors}`);
    }
    srv.kill(); await sleep(500);
}
const med = (xs) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const versions = Object.fromEntries(["express", "fastify", "hono", "@hono/node-server", "autocannon"].map((p) =>
    [p, JSON.parse(execFileSync("cat", [here(`../node_modules/${p}/package.json`)], { encoding: "utf8" })).version]));
const out = { date: new Date().toISOString().slice(0, 10), node: process.version, cpus: cpus().length, runs, seconds, versions, results: {} };
for (const s of SERVERS) out.results[s] = Object.fromEntries(CONNS.map((c) => [c, {
    rps: med(raw[s][c].map((x) => x.rps)), p50: med(raw[s][c].map((x) => x.p50)), p99: med(raw[s][c].map((x) => x.p99)),
    errors: raw[s][c].reduce((a, x) => a + x.errors, 0), all: raw[s][c].map((x) => x.rps) }]));
for (const s of SERVERS) console.log(s.padEnd(15), CONNS.map((c) => `c${c}: ${out.results[s][c].rps}`).join(" · "));
writeFileSync(here("../results.json"), JSON.stringify(out, null, 2));
