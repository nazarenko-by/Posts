// Перевірка: усі варіанти дають однакові групи.
import { VARIANTS, makeItems } from "./variants.mjs";
const items = makeItems(1000);
const norm = (r) => JSON.stringify(Object.fromEntries([...(r instanceof Map ? r : Object.entries(r))].map(([k, v]) => [k, v.map((p) => p.id)]).sort()));
const ref = norm(VARIANTS.forOf(items));
for (const [k, f] of Object.entries(VARIANTS)) console.log(k.padEnd(14), norm(f(items)) === ref ? "OK" : "DIFF");
console.log(Object.entries(VARIANTS.forOf(items)).map(([k, v]) => `${k} ${v.length}`).join(", "));
