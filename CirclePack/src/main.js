// Zoomable circle packing: рядки коду NBY Shop з cloc --by-file --json. Площа кола = рядки коду, колір - папка верхнього рівня.
import * as d3 from "d3";
import "d3-transition"; // додає selection.transition() - без цього бандлер може викинути його як «невикористаний»
import cloc from "./cloc.json";

const files = Object.entries(cloc).filter(([k]) => !["header", "SUM"].includes(k));
const tree = { name: "NBY Shop", children: [] };
for (const [path, v] of files) {
  const parts = path.split("/");
  let node = tree;
  for (const p of parts.slice(0, -1)) {
    let c = node.children.find((x) => x.name === p && x.children);
    if (!c) { c = { name: p, children: [] }; node.children.push(c); }
    node = c;
  }
  node.children.push({ name: parts.at(-1), path, code: v.code, comment: v.comment });
}
document.querySelector("#summary").textContent =
  `${files.length} файлів · ${cloc.SUM.code.toLocaleString("uk-UA")} рядків коду · ${cloc.SUM.comment} коментарів · ${cloc.SUM.blank} порожніх (cloc ${cloc.header.cloc_version})`;

const size = 800;
const root = d3.pack().size([size, size]).padding(4)(d3.hierarchy(tree).sum((d) => d.code || 0).sort((a, b) => b.value - a.value));
const tops = root.children.map((d) => d.data.name);
const color = d3.scaleOrdinal(tops, ["#7aa2f7", "#bb9af7", "#1abc9c", "#ff9e64", "#e0af68", "#f7768e", "#9ece6a"]);
const topOf = (d) => (d.depth === 0 ? null : d.ancestors().at(-2).data.name);

const svg = d3.select("#chart").attr("viewBox", [-size / 2, -size / 2, size, size]);
const node = svg.append("g").selectAll("circle").data(root.descendants().slice(1)).join("circle")
  .attr("fill", (d) => (d.children ? "none" : color(topOf(d))))
  .attr("fill-opacity", 0.6)
  .attr("stroke", (d) => color(topOf(d)))
  .attr("stroke-width", (d) => (d.children ? 2 : 1));
const label = svg.append("g").selectAll("text").data(root.descendants().slice(1)).join("text")
  .attr("text-anchor", "middle").attr("fill", (d) => (d.children ? color(topOf(d)) : "#0b0f17"))
  .text((d) => (d.children ? d.data.name + "/" : d.data.name.replace(/\.tsx?$/, "")));

const tip = document.querySelector("#tip");
node.filter((d) => !d.children).on("pointermove", (e, d) => {
  tip.hidden = false; tip.style.left = e.clientX + 12 + "px"; tip.style.top = e.clientY + 12 + "px";
  tip.textContent = `${d.data.path} · ${d.data.code} рядків коду · ${d.data.comment} коментарів`;
}).on("pointerleave", () => { tip.hidden = true; });

let focus = root, view;
const zoomTo = (v) => {
  const k = size / v[2]; view = v;
  node.attr("transform", (d) => `translate(${(d.x - v[0]) * k},${(d.y - v[1]) * k})`).attr("r", (d) => d.r * k);
  label.attr("transform", (d) => `translate(${(d.x - v[0]) * k},${(d.y - v[1]) * k + (d.children ? -d.r * k + 16 : 4)})`)
    .style("display", (d) => (d.r * k > (d.children ? 30 : 44) && (d.parent === focus || d.parent?.parent === focus || d.children && d.parent === focus) ? null : "none"));
};
const zoom = (d) => {
  focus = d;
  svg.transition().duration(600).tween("zoom", () => { const i = d3.interpolateZoom(view, [d.x, d.y, d.r * 2]); return (t) => zoomTo(i(t)); });
};
node.filter((d) => d.children).on("click", (e, d) => { e.stopPropagation(); if (focus !== d) zoom(d); });
svg.on("click", () => zoom(focus.parent ?? root));
zoomTo([root.x, root.y, root.r * 2]);
