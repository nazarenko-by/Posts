import assert from "node:assert/strict";
import { formatOrderNumber } from "../src/order-number.ts";

describe("formatOrderNumber", () => {
    it("доповнює нулями", () => assert.equal(formatOrderNumber(42, new Date("2026-03-01")), "NBY-2026-00042"));
    it("рік зі дати", () => assert.equal(formatOrderNumber(1, new Date("2027-01-15")), "NBY-2027-00001"));
    it("5 цифр без зміни", () => assert.equal(formatOrderNumber(12345, new Date("2026-06-01")), "NBY-2026-12345"));
    it("6 цифр не обрізає", () => assert.equal(formatOrderNumber(123456, new Date("2026-06-01")), "NBY-2026-123456"));
});
