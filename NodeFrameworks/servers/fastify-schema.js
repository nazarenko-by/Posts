// Fastify зі схемою відповіді: серіалізація через fast-json-stringify замість JSON.stringify.
import Fastify from "fastify";
import { catalog, PORT } from "./data.js";
const app = Fastify({ logger: false });
const product = { type: "object", properties: {
    id: { type: "string" }, slug: { type: "string" }, title: { type: "string" }, category: { type: "string" },
    priceUAH: { type: "integer" }, compareAt: { type: ["integer", "null"] }, rating: { type: "number" },
    badge: { type: ["string", "null"] }, image: { type: "string" }, stock: { type: "integer" } } };
app.get("/api/products", { schema: { response: { 200: { type: "object", properties: {
    page: { type: "integer" }, total: { type: "integer" }, items: { type: "array", items: product } } } } } },
    async (req) => catalog(Number(req.query.page || 1)));
await app.listen({ port: PORT, host: "127.0.0.1" });
