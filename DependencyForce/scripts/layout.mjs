// graph.json → layout.json: позиції вузлів d3-force (детерміновано, 600 тиків), групи й поліфіли - для Remotion-кадру.
import { readFileSync, writeFileSync } from "node:fs";
import { forceSimulation, forceLink, forceManyBody, forceCollide, forceX, forceY } from "d3-force";
const g = JSON.parse(readFileSync("graph.json", "utf8"));
// поліфіли / es-shims (перевірено вручну за списком імен)
const NOT_SHIM = new Set(["has-flag", "is-extglob", "is-glob", "is-fullwidth-code-point", "is-number", "is-core-module", "@nolyfill/is-core-module", "is-bun-module"]);
const SHIM = /^(es-|call-bind|call-bound|get-intrinsic|get-proto|has-|is-|define-|function\.prototype|functions-have-names|array\.prototype|array-includes|array-buffer|arraybuffer|object\.|object-keys|object-inspect|string\.prototype|safe-|which-|typed-array|data-view|set-function|set-proto|gopd|hasown|dunder-proto|math-intrinsics|internal-slot|globalthis|reflect\.|side-channel|stop-iteration|possible-typed|available-typed|own-keys|async-function|generator-function|regexp\.prototype|iterator\.prototype|get-symbol-description|for-each|unbox-primitive)/;
const BIG = ["eslint-config-next", "eslint", "prisma", "lint-staged", "@tailwindcss/postcss", "cmdk", "next"];
const nodes = [{ id: "root", name: "nby-shop", group: "root", dev: false }, ...g.nodes];
for (const n of nodes) { n.shim = n.id !== "root" && SHIM.test(n.name) && !NOT_SHIM.has(n.name); n.g = BIG.includes(n.group) ? n.group : n.group === "спільні" ? "спільні" : n.group === "root" ? "root" : "інші"; }
const idx = new Map(nodes.map((n, i) => [n.id, i]));
const links = g.links.map((l) => ({ source: idx.get(l.source), target: idx.get(l.target) }));
// центри груп - щоб кластери не злипались
const C = { root: [300, 290], "eslint-config-next": [200, 330], eslint: [420, 380], prisma: [470, 150], "lint-staged": [130, 130], "@tailwindcss/postcss": [330, 110], cmdk: [520, 280], next: [430, 490], "спільні": [320, 230], "інші": [130, 470] };
let seed = 42;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const sim = forceSimulation(nodes).randomSource(rnd)
  .force("link", forceLink(links).distance(14).strength(0.5))
  .force("charge", forceManyBody().strength(-16))
  .force("collide", forceCollide(4.2))
  .force("x", forceX((n) => C[n.g][0]).strength(0.08))
  .force("y", forceY((n) => C[n.g][1]).strength(0.08))
  .stop();
for (let i = 0; i < 600; i++) sim.tick();
// вмістити в 600×540 з відступом
const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y);
const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
const k = Math.min(580 / (x1 - x0), 520 / (y1 - y0));
const out = {
  n: nodes.map((n) => [Math.round(10 + (n.x - x0) * k), Math.round(56 + (n.y - y0) * k), n.g, n.dev ? 1 : 0, n.shim ? 1 : 0]),
  l: links.map((l) => [l.source.index, l.target.index]),
  shims: nodes.filter((n) => n.shim).length,
};
writeFileSync("layout.json", JSON.stringify(out));
console.log("nodes", out.n.length, "links", out.l.length, "shims", out.shims, "bytes", JSON.stringify(out).length);
