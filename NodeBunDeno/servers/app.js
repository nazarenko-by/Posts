// Той самий Hono-застосунок для всіх рантаймів (Web-стандарт fetch(Request) → Response).
import { Hono } from "hono";
import { catalog } from "./data.js";
export const app = new Hono();
app.get("/api/products", (c) => c.json(catalog(Number(c.req.query("page") || 1))));
