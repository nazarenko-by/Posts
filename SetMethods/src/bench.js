// Запускається в браузері: window.runBench(sizes) → результати; кожен варіант - прогрів, потім 7 серій ~100 мс, медіана.
import { OPS, makeData } from "./variants.js";
const size = (r) => (r instanceof Set ? r.size : r.length);
const sorted = (r) => [...r].sort().join(",");
window.runBench = async (sizes, skipSlowAbove) => {
  const out = {};
  for (const n of sizes) {
    const d = makeData(n);
    for (const [op, vs] of Object.entries(OPS)) {
      const ref = sorted(vs[Object.keys(vs)[0]](d));
      for (const [name, fn] of Object.entries(vs)) {
        if (name === "filter + includes" && n > skipSlowAbove) continue;
        if (sorted(fn(d)) !== ref) throw new Error(`${op}/${name}: different result`);
        // калібрування подвоєнням (у Firefox і WebKit таймер грубий): reps, щоб серія тривала ≥ 50 мс
        let reps = 1;
        while (true) { const t = performance.now(); for (let i = 0; i < reps; i++) fn(d); if (performance.now() - t >= 50 || reps >= 1 << 20) break; reps *= 2; }
        const batches = [];
        for (let k = 0; k < 7; k++) { const t = performance.now(); for (let i = 0; i < reps; i++) fn(d); batches.push((performance.now() - t) / reps); await new Promise((r) => setTimeout(r, 0)); }
        batches.sort((x, y) => x - y);
        ((out[op] ??= {})[name] ??= {})[n] = +batches[3].toPrecision(4);
      }
    }
  }
  return out;
};
