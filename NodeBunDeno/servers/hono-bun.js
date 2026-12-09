// Bun: рідний Bun.serve, той самий Hono-застосунок.
import { app } from "./app.js";
import { PORT } from "./data.js";
Bun.serve({ port: PORT, hostname: "127.0.0.1", fetch: app.fetch });
