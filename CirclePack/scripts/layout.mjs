// cloc.json (cloc --by-file --json по NBY Shop) → pack.json: d3.pack, площа кола = рядки коду; для файлів - ще й коментарі.
import { readFileSync, writeFileSync } from "node:fs";
import { hierarchy, pack } from "d3-hierarchy";
const d = JSON.parse(readFileSync(process.argv[2] || "cloc.json", "utf8"));
const files = Object.entries(d).filter(([k]) => !["header", "SUM"].includes(k));
const root = { name: "NBY Shop", children: [] };
for (const [path, v] of files) {
  const parts = path.split("/");
  let node = root;
  for (const p of parts.slice(0, -1)) {
    let c = node.children.find((x) => x.name === p && x.children);
    if (!c) { c = { name: p, children: [] }; node.children.push(c); }
    node = c;
  }
  node.children.push({ name: parts.at(-1), path, code: v.code, comment: v.comment, blank: v.blank });
}
const h = hierarchy(root).sum((n) => n.code || 0).sort((a, b) => b.value - a.value);
pack().size([560, 560]).padding((n) => (n.depth === 0 ? 8 : 4))(h);
const top = (n) => (n.depth === 0 ? "root" : n.ancestors().at(-2).data.name);
const out = h.descendants().map((n) => ({
  x: +n.x.toFixed(1), y: +n.y.toFixed(1), r: +n.r.toFixed(1), depth: n.depth, leaf: !n.children,
  name: n.data.name, top: top(n), code: n.value, comment: n.data.comment ?? null, path: n.data.path ?? null,
}));
writeFileSync("pack.json", JSON.stringify(out));
console.log(out.length, "nodes; total", h.value, "SUM", d.SUM);
