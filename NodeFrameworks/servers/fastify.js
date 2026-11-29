import Fastify from "fastify";
import { catalog, PORT } from "./data.js";
const app = Fastify({ logger: false });
app.get("/api/products", async (req) => catalog(Number(req.query.page || 1)));
await app.listen({ port: PORT, host: "127.0.0.1" });
