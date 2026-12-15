// gzip, Brotli чи zstd: стиснення клієнтських файлів NBY Shop (.next/static: JS + CSS) і HTML сторінок.
//   node scripts/bench.mjs <шлях до .next>  →  results.json
// Node zlib (вбудовані zlib, brotli і zstd), один потік; для кожного алгоритму й рівня - сумарний розмір і час стискання/розпакування
// всіх файлів; медіана з 7 повторів (прогрів - 2).
import zlib from "node:zlib";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, extname } from "node:path";

const next = process.argv[2];
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const assets = walk(join(next, "static")).filter((p) => [".js", ".css"].includes(extname(p)));
const html = walk(join(next, "server/app")).filter((p) => p.endsWith(".html"));
const sets = { assets: assets.map((p) => readFileSync(p)), html: html.map((p) => readFileSync(p)) };

const B = zlib.constants;
const CODECS = [
  ...[1, 6, 9].map((l) => ({ id: `gzip-${l}`, algo: "gzip", level: l, c: (b) => zlib.gzipSync(b, { level: l }), d: (b) => zlib.gunzipSync(b) })),
  ...[4, 6, 11].map((l) => ({ id: `br-${l}`, algo: "brotli", level: l, c: (b) => zlib.brotliCompressSync(b, { params: { [B.BROTLI_PARAM_QUALITY]: l, [B.BROTLI_PARAM_SIZE_HINT]: b.length } }), d: (b) => zlib.brotliDecompressSync(b) })),
  ...[3, 9, 19].map((l) => ({ id: `zstd-${l}`, algo: "zstd", level: l, c: (b) => zlib.zstdCompressSync(b, { params: { [B.ZSTD_c_compressionLevel]: l } }), d: (b) => zlib.zstdDecompressSync(b) })),
];
const now = () => Number(process.hrtime.bigint()) / 1e6;
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

const out = { date: new Date().toISOString().slice(0, 10), node: process.version, zlib: process.versions.zlib, brotli: process.versions.brotli, zstd: process.versions.zstd,
  files: { assets: assets.length, html: html.length }, raw: { assets: sets.assets.reduce((a, b) => a + b.length, 0), html: sets.html.reduce((a, b) => a + b.length, 0) }, results: {} };
for (const [name, files] of Object.entries(sets)) {
  out.results[name] = {};
  for (const k of CODECS) {
    const comp = files.map(k.c);
    // перевірка: розпаковане == оригінал
    comp.forEach((c, i) => { if (!k.d(c).equals(files[i])) throw new Error(`${k.id}: mismatch`); });
    const ct = [], dt = [];
    for (let r = 0; r < 9; r++) {
      let t = now(); for (const f of files) k.c(f); const c1 = now() - t;
      t = now(); for (const c of comp) k.d(c); const d1 = now() - t;
      if (r >= 2) { ct.push(c1); dt.push(d1); }
    }
    const size = comp.reduce((a, b) => a + b.length, 0);
    out.results[name][k.id] = { algo: k.algo, level: k.level, bytes: size, kb: +(size / 1024).toFixed(1), pct: +(100 * size / out.raw[name]).toFixed(1), compressMs: +med(ct).toFixed(1), decompressMs: +med(dt).toFixed(2) };
    console.log(name.padEnd(6), k.id.padEnd(8), `${(size / 1024).toFixed(1)} KB`, `${med(ct).toFixed(1)} ms`, `${med(dt).toFixed(2)} ms`);
  }
}
writeFileSync("results.json", JSON.stringify(out, null, 2));
console.log(out.raw, out.files, process.versions.zstd);
