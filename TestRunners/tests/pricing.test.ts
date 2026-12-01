import assert from "node:assert/strict";
import { SHIPPING_OPTIONS, PAYMENT_OPTIONS, COD_FEE_UAH } from "../src/pricing.ts";

describe("pricing", () => {
    it("3 способи доставки", () => assert.equal(SHIPPING_OPTIONS.length, 3));
    it("курʼєр 99 ₴", () => assert.equal(SHIPPING_OPTIONS.find((o) => o.value === "courier")?.priceUAH, 9900));
    it("нова пошта безкоштовно", () => assert.equal(SHIPPING_OPTIONS[0].priceUAH, 0));
    it("3 способи оплати", () => assert.deepEqual(PAYMENT_OPTIONS.map((o) => o.value), ["card", "apple_pay", "cod"]));
    it("накладений платіж 20 ₴", () => assert.equal(COD_FEE_UAH, 2000));
});
