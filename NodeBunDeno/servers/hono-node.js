// Node: Hono через @hono/node-server (адаптер fetch → node:http).
import { serve } from "@hono/node-server";
import { app } from "./app.js";
import { PORT } from "./data.js";
serve({ fetch: app.fetch, port: PORT, hostname: "127.0.0.1" });
