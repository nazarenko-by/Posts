import assert from "node:assert/strict";
import { productSchema } from "../src/product-schema.ts";

const base = { title: "Худі NBY", category: "hoodies", priceUAH: "1990", compareAtUAH: "", stock: "5", description: "" };
describe("productSchema", () => {
    it("валідний товар", () => assert.ok(productSchema.safeParse(base).success));
    it("ціна з рядка в число", () => assert.equal(typeof (productSchema.parse(base) as { priceUAH: number }).priceUAH, "number"));
    it("порожня стара ціна → undefined", () => assert.equal((productSchema.parse(base) as { compareAtUAH?: number }).compareAtUAH, undefined));
    it("нульова ціна", () => assert.ok(!productSchema.safeParse({ ...base, priceUAH: "0" }).success));
    it("від'ємний залишок", () => assert.ok(!productSchema.safeParse({ ...base, stock: "-1" }).success));
    it("коротка назва", () => assert.ok(!productSchema.safeParse({ ...base, title: "Х" }).success));
});
