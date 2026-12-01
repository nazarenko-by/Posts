// Скільки триває прогін тестів: Vitest, Jest (@swc/jest і ts-jest) і node:test - на тих самих тестах NBY Shop.
//   node scripts/bench.mjs [runs=5]  →  results.json
// Тести - tests/*.test.ts (9 файлів, 68 тестів: картка, slugify, номер замовлення, ціни, Zod-схеми, JWT) з node:assert,
// тож тіла тестів однакові для всіх раннерів. Два розміри: 9 файлів і 90 файлів (ті самі тести, скопійовані ×10).
// cold - кеш раннера видалено (node_modules/.vite, кеш Jest); warm - другий запуск поспіль. Час - стіна від старту процесу.
import { execSync } from "node:child_process";
import { cpSync, rmSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cpus, tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const runs = Number(process.argv[2] || 5);
const jestCache = join(tmpdir(), "jest-bench-cache");
const RUNNERS = {
    vitest: { cmd: "npx vitest run", clear: () => rmSync(join(root, "node_modules/.vite"), { recursive: true, force: true }) },
    "vitest-no-isolate": { cmd: "npx vitest run --no-isolate", clear: () => rmSync(join(root, "node_modules/.vite"), { recursive: true, force: true }) },
    "jest-swc": { cmd: `npx jest -c jest.swc.config.cjs --cacheDirectory ${jestCache}`, clear: () => rmSync(jestCache, { recursive: true, force: true }) },
    "jest-ts-jest": { cmd: `npx jest -c jest.tsjest.config.cjs --cacheDirectory ${jestCache}`, clear: () => rmSync(jestCache, { recursive: true, force: true }) },
    "node-test": { cmd: "node --import ./setup-node.mjs --test 'tests/**/*.test.ts'", clear: () => {} },
};

function setSize(copies) {
    const dir = join(root, "tests");
    for (const f of readdirSync(dir)) if (/\.copy\d+\.test\.ts$/.test(f)) rmSync(join(dir, f));
    const base = readdirSync(dir).filter((f) => f.endsWith(".test.ts"));
    for (let c = 1; c < copies; c++) for (const f of base) cpSync(join(dir, f), join(dir, f.replace(".test.ts", `.copy${c}.test.ts`)));
    return readdirSync(dir).filter((f) => f.endsWith(".test.ts")).length;
}
const time = (cmd) => { const t0 = performance.now(); execSync(cmd, { cwd: root, stdio: "pipe", env: { ...process.env, CI: "1" } }); return Math.round(performance.now() - t0); };
const med = (xs) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];

const out = { date: new Date().toISOString().slice(0, 10), node: process.version, cpus: cpus().length, runs, results: {} };
for (const copies of [1, 10]) {
    const files = setSize(copies);
    for (let r = 0; r < runs; r++) for (const [name, cfg] of Object.entries(RUNNERS)) {
        cfg.clear();
        const cold = time(cfg.cmd);
        const warm = time(cfg.cmd);
        const slot = ((out.results[files] ??= {})[name] ??= { cold: [], warm: [] });
        slot.cold.push(cold); slot.warm.push(warm);
        console.log(`${String(files).padStart(3)} файлів ${name.padEnd(18)} run ${r + 1}: cold ${cold} ms · warm ${warm} ms`);
    }
}
setSize(1);
for (const sizes of Object.values(out.results)) for (const v of Object.values(sizes)) { v.coldMs = med(v.cold); v.warmMs = med(v.warm); }
writeFileSync(join(root, "results.json"), JSON.stringify(out, null, 2));
