// Force graph залежностей NBY Shop: вузол - пакет у node_modules, ребро - «хто кого тягне».
// Колір - пряма залежність, через яку пакет потрапив у проєкт; обведені - ідуть у продакшн.
import * as d3 from "d3";
import graph from "./graph.json";

const SHIM = /^(es-|call-bind|call-bound|get-intrinsic|get-proto|has-|is-|define-|function\.prototype|functions-have-names|array\.prototype|array-includes|array-buffer|arraybuffer|object\.|object-keys|object-inspect|string\.prototype|safe-|which-|typed-array|data-view|set-function|set-proto|gopd|hasown|dunder-proto|math-intrinsics|internal-slot|globalthis|reflect\.|side-channel|stop-iteration|possible-typed|available-typed|own-keys|async-function|generator-function|regexp\.prototype|iterator\.prototype|get-symbol-description|for-each|unbox-primitive)/;
const NOT_SHIM = new Set(["has-flag", "is-extglob", "is-glob", "is-fullwidth-code-point", "is-number", "is-core-module", "@nolyfill/is-core-module", "is-bun-module"]);
const BIG = graph.stats.filter((s) => s.exclusive >= 10).map((s) => s.name);
const groupOf = (n) => (BIG.includes(n.group) ? n.group : n.group === "спільні" ? "спільні" : "інші");
const nodes = [{ id: "root", name: "nby-shop", g: "root", dev: false }, ...graph.nodes.map((n) => ({ ...n, g: groupOf(n), shim: SHIM.test(n.name) && !NOT_SHIM.has(n.name) }))];
const byId = new Map(nodes.map((n) => [n.id, n]));
const links = graph.links.map((l) => ({ source: byId.get(l.source), target: byId.get(l.target) }));
const keys = [...BIG, "спільні", "інші"];
const color = d3.scaleOrdinal(keys, ["#f7768e", "#e0af68", "#1abc9c", "#bb9af7", "#7dcfff", "#ff9e64", "#9ece6a", "#a9b1d6", "#565f89"]).unknown("#ffffff");

document.querySelector("#summary").textContent =
  `${graph.installed} пакетів (${graph.platform}) з ${graph.lockEntries} записів package-lock.json · у продакшн ${graph.prod} · зв'язків ${graph.edges}`;
const legend = d3.select("#legend");
legend.append("p").text("скільки тягне пряма залежність:");
for (const s of graph.stats.slice(0, 12)) {
  const row = legend.append("div");
  row.append("i").style("background", color(BIG.includes(s.name) ? s.name : "інші"));
  row.append("span").text(s.name + (s.dev ? " (dev)" : ""));
  row.append("b").text(`${s.total} · ${s.exclusive}`);
}
legend.append("p").style("color", "var(--muted)").text("усього · лише через неї");

const svg = d3.select("#chart");
const { width, height } = svg.node().getBoundingClientRect();
svg.attr("viewBox", [-width / 2, -height / 2, width, height]);
const g = svg.append("g");
svg.call(d3.zoom().scaleExtent([0.3, 6]).on("zoom", (e) => g.attr("transform", e.transform)));

const link = g.append("g").attr("stroke-opacity", 0.25).selectAll("line").data(links).join("line").attr("stroke", (d) => color(d.target.g));
const node = g.append("g").selectAll("circle").data(nodes).join("circle")
  .attr("r", (d) => (d.id === "root" ? 9 : d.dev ? 3.5 : 5))
  .attr("fill", (d) => color(d.g))
  .attr("stroke", (d) => (!d.dev && d.id !== "root" ? "#fff" : null)).attr("stroke-width", 1.2);

const sim = d3.forceSimulation(nodes)
  .force("link", d3.forceLink(links).distance(16).strength(0.5))
  .force("charge", d3.forceManyBody().strength(-18))
  .force("collide", d3.forceCollide(5))
  .force("x", d3.forceX(0).strength(0.04))
  .force("y", d3.forceY(0).strength(0.04))
  .on("tick", () => {
    link.attr("x1", (d) => d.source.x).attr("y1", (d) => d.source.y).attr("x2", (d) => d.target.x).attr("y2", (d) => d.target.y);
    node.attr("cx", (d) => d.x).attr("cy", (d) => d.y);
  });

node.call(d3.drag()
  .on("start", (e, d) => { if (!e.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
  .on("drag", (e, d) => { d.fx = e.x; d.fy = e.y; })
  .on("end", (e, d) => { if (!e.active) sim.alphaTarget(0); d.fx = d.fy = null; }));

const tip = document.querySelector("#tip");
node.on("pointermove", (e, d) => {
  tip.hidden = false;
  tip.style.left = e.clientX + 12 + "px"; tip.style.top = e.clientY + 12 + "px";
  tip.textContent = d.id === "root" ? "nby-shop" : `${d.name}@${d.version} · ${d.dev ? "dev" : "продакшн"} · через ${d.owners?.join(", ") ?? "—"}`;
}).on("pointerleave", () => { tip.hidden = true; });

for (const r of document.querySelectorAll("input[name=mode]")) r.addEventListener("change", (e) => {
  const m = e.target.value;
  const on = (d) => m === "all" || d.id === "root" || (m === "prod" ? !d.dev : d.shim);
  node.attr("opacity", (d) => (on(d) ? 1 : 0.1));
  link.attr("opacity", (d) => (on(d.target) ? 1 : 0.1));
});
