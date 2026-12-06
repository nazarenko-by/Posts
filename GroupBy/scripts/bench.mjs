// Матриця: 7 варіантів × 4 розміри × 3 окремі процеси, по черзі (interleaving); процес прив'язано до ядра 1.
import { execFileSync } from "child_process";
import fs from "fs";
const VARS = ["objectGroupBy", "mapGroupBy", "forOf", "reducePush", "reduceSpread", "lodash", "esToolkit"];
const NS = [100, 1000, 10000, 100000];
const ROUNDS = 3;
const raw = [];
for (let r = 0; r < ROUNDS; r++) for (const n of NS) for (const v of VARS) {
  const out = execFileSync("taskset", ["-c", "1", "node", "scripts/one.mjs", v, String(n)], { encoding: "utf8" });
  const j = JSON.parse(out); raw.push(j); console.log(r, n, v, j.ms.toFixed(4));
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const results = {};
for (const v of VARS) { results[v] = {}; for (const n of NS) results[v][n] = +med(raw.filter((x) => x.name === v && x.n === n).map((x) => x.ms)).toPrecision(4); }
fs.writeFileSync("results.json", JSON.stringify({ date: new Date().toISOString().slice(0, 10), node: process.version, cpu: "Linux, 2 ядра, taskset -c 1", unit: "мс на один виклик, медіана з 3 процесів (у кожному - медіана з 7 серій)", results, raw }, null, 2));
console.table(results);
