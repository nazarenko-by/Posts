// package-lock.json → граф залежностей NBY Shop: вузли - встановлені пакети (для macOS arm64), ребра - «хто кого тягне».
//   node scripts/graph.mjs <package-lock.json> [os=darwin] [cpu=arm64]  →  graph.json
// Резолвинг як у Node: для залежності X пакета з шляхом p шукаємо p/node_modules/X, потім вище по дереву, до node_modules/X.
import { readFileSync, writeFileSync } from "node:fs";
const [lockPath, OS = "darwin", CPU = "arm64"] = process.argv.slice(2);
const lock = JSON.parse(readFileSync(lockPath, "utf8"));
const P = lock.packages;
const fits = (m) => (!m.os || m.os.includes(OS) || (m.os.every((o) => o.startsWith("!")) && !m.os.includes("!" + OS)))
  && (!m.cpu || m.cpu.includes(CPU) || (m.cpu.every((c) => c.startsWith("!")) && !m.cpu.includes("!" + CPU)));
const nameOf = (path) => path.slice(path.lastIndexOf("node_modules/") + 13);
function resolve(from, dep) {
  let base = from;
  while (true) {
    const cand = (base ? base + "/" : "") + "node_modules/" + dep;
    if (P[cand]) return cand;
    if (!base) return null;
    const i = base.lastIndexOf("/node_modules/");
    base = i < 0 ? "" : base.slice(0, i);
  }
}
// обхід від кореня: лише те, що реально встановиться (опційні під іншу ОС - пропускаємо)
const root = P[""];
const directProd = Object.keys(root.dependencies || {}), directDev = Object.keys(root.devDependencies || {});
const nodes = new Map(), edges = [];
const stack = [""];
const seen = new Set([""]);
while (stack.length) {
  const p = stack.pop(); const m = P[p];
  const deps = { ...(m.dependencies || {}), ...(m.optionalDependencies || {}), ...(p === "" ? m.devDependencies || {} : {}) };
  for (const d of Object.keys(deps)) {
    const t = resolve(p, d);
    if (!t || !fits(P[t])) continue;
    edges.push([p, t]);
    if (!seen.has(t)) { seen.add(t); stack.push(t); }
  }
}
// продакшн-дерево: усе, що досяжне з dependencies кореня (як npm ci --omit=dev); peer-залежності не враховуємо
const outAll = new Map(); for (const [a, b] of edges) { if (!outAll.has(a)) outAll.set(a, []); outAll.get(a).push(b); }
const prodSet = new Set(); const pst = Object.keys(root.dependencies || {}).map((n) => "node_modules/" + n).filter((p) => P[p]);
for (const p of pst) prodSet.add(p);
while (pst.length) for (const n of outAll.get(pst.pop()) || []) if (!prodSet.has(n)) { prodSet.add(n); pst.push(n); }
for (const p of seen) if (p) nodes.set(p, { id: p, name: nameOf(p), version: P[p].version, dev: !prodSet.has(p), size: 0 });
// скільки пакетів тягне кожна пряма залежність (транзитивно) і скільки - лише через неї
const out = new Map(); for (const [a, b] of edges) { if (!out.has(a)) out.set(a, []); out.get(a).push(b); }
const reach = (start) => { const s = new Set([start]); const st = [start]; while (st.length) for (const n of out.get(st.pop()) || []) if (!s.has(n)) { s.add(n); st.push(n); } return s; };
const direct = [...directProd.map((n) => ({ n, dev: false })), ...directDev.map((n) => ({ n, dev: true }))].map(({ n, dev }) => ({ name: n, dev, path: "node_modules/" + n }));
const reachOf = Object.fromEntries(direct.map((d) => [d.name, reach(d.path)]));
const owner = new Map(); // хто з прямих тягне пакет
for (const d of direct) for (const p of reachOf[d.name]) { if (!owner.has(p)) owner.set(p, []); owner.get(p).push(d.name); }
const stats = direct.map((d) => ({ name: d.name, dev: d.dev, version: P[d.path]?.version, total: reachOf[d.name].size, exclusive: [...reachOf[d.name]].filter((p) => owner.get(p).length === 1).length }))
  .sort((a, b) => b.total - a.total);
for (const [p, o] of owner) { const n = nodes.get(p); n.owners = o; n.group = o.length === 1 ? o[0] : "спільні"; }
// вхідні ребра - популярність
const indeg = new Map(); for (const [, b] of edges) indeg.set(b, (indeg.get(b) || 0) + 1);
const popular = [...indeg].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([p, c]) => ({ name: nameOf(p), dependents: c }));
const g = {
  lockfileVersion: lock.lockfileVersion, platform: `${OS}-${CPU}`, lockEntries: Object.keys(P).length - 1,
  installed: nodes.size, prod: [...nodes.values()].filter((n) => !n.dev).length, dev: [...nodes.values()].filter((n) => n.dev).length,
  directProd: directProd.length, directDev: directDev.length, edges: edges.filter(([a]) => a).length + directProd.length + directDev.length,
  stats, popular,
  nodes: [...nodes.values()].map(({ id, name, version, dev, group, owners }) => ({ id, name, version, dev, group, owners })),
  links: edges.map(([a, b]) => ({ source: a || "root", target: b })),
};
writeFileSync("graph.json", JSON.stringify(g));
console.log({ lockEntries: g.lockEntries, installed: g.installed, prod: g.prod, dev: g.dev, edges: g.edges, directProd: g.directProd, directDev: g.directDev });
console.table(stats); console.table(popular);
