import express from "express";
import { catalog, PORT } from "./data.js";
const app = express();
app.get("/api/products", (req, res) => res.json(catalog(Number(req.query.page || 1))));
app.listen(PORT);
