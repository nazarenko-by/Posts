import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { catalog, PORT } from "./data.js";
const app = new Hono();
app.get("/api/products", (c) => c.json(catalog(Number(c.req.query("page") || 1))));
serve({ fetch: app.fetch, port: PORT, hostname: "127.0.0.1" });
