// Один процес = один варіант × один розмір. node scripts/one.mjs <variant> <n>
import { VARIANTS, makeItems } from "./variants.mjs";
const [name, nStr] = process.argv.slice(2);
const n = +nStr, fn = VARIANTS[name], items = makeItems(n);
const now = () => Number(process.hrtime.bigint()) / 1e6;
let sink = 0;
const call = () => { const r = fn(items); sink += r instanceof Map ? r.size : Object.keys(r).length; };
// прогрів: до 300 мс або 50 викликів
let t0 = now(), w = 0; while (now() - t0 < 300 && w < 50) { call(); w++; }
// 7 серій; у серії стільки викликів, щоб серія тривала ~150 мс (мінімум 1)
const one = (() => { const a = now(); call(); return now() - a; })();
const reps = Math.max(1, Math.round(150 / Math.max(one, 1e-4)));
const batches = [];
for (let b = 0; b < 7; b++) { const a = now(); for (let i = 0; i < reps; i++) call(); batches.push((now() - a) / reps); }
batches.sort((x, y) => x - y);
console.log(JSON.stringify({ name, n, ms: batches[3], min: batches[0], max: batches[6], reps, sink: sink > 0 }));
