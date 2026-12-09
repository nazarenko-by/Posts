// Deno: рідний Deno.serve, той самий Hono-застосунок.
import { app } from "./app.js";
import { PORT } from "./data.js";
Deno.serve({ port: PORT, hostname: "127.0.0.1", onListen() {} }, app.fetch);
