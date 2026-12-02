// Мок API магазину + статика зібраного варіанта. Кожна відповідь API - із затримкою 150 мс (як справжній бекенд з БД).
// Записує журнал запитів до /api: url, початок і кінець (мс від старту сервера).
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const products = Array.from({ length: 24 }, (_, i) => ({ id: String(i + 1), slug: `product-${i + 1}`, title: `Товар №${i + 1}`,
    priceUAH: 199000 + i * 1000, image: `/img/${i + 1}.webp`, rating: 4.6 }));
const reviews = (id) => Array.from({ length: 20 }, (_, k) => ({ id: `${id}-${k}`, author: `Покупець ${k}`, rating: 1 + (k % 5), comment: "Класна річ, рекомендую." }));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css" };

export function start(distDir, port, delayMs = 150) {
    const log = [];
    const t0 = performance.now();
    const server = createServer((req, res) => {
        const url = new URL(req.url, "http://x");
        if (url.pathname.startsWith("/api/")) {
            const entry = { url: url.pathname, start: Math.round(performance.now() - t0) };
            log.push(entry);
            setTimeout(() => {
                const m = url.pathname.match(/^\/api\/products\/(\d+)$/);
                const body = JSON.stringify(m ? { ...products[Number(m[1]) - 1], reviews: reviews(m[1]) } : { items: products, total: 24 });
                res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
                res.end(body);
                entry.end = Math.round(performance.now() - t0);
                entry.bytes = Buffer.byteLength(body);
            }, delayMs);
            return;
        }
        const file = join(distDir, url.pathname);
        const path = existsSync(file) && extname(file) ? file : join(distDir, "index.html");
        res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" });
        res.end(readFileSync(path));
    }).listen(port);
    return { log, server, t0 };
}
