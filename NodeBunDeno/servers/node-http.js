// Базова лінія: голий node:http без фреймворка.
import { createServer } from "node:http";
import { catalog, PORT } from "./data.js";
createServer((req, res) => {
    if (req.method === "GET" && req.url.startsWith("/api/products")) {
        const page = Number(new URL(req.url, "http://x").searchParams.get("page") || 1);
        const body = JSON.stringify(catalog(page));
        res.writeHead(200, { "content-type": "application/json; charset=utf-8", "content-length": Buffer.byteLength(body) });
        return res.end(body);
    }
    res.writeHead(404).end();
}).listen(PORT, "127.0.0.1");
