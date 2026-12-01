import assert from "node:assert/strict";
import { formatUAH } from "../src/format.ts";

const norm = (s: string) => s.replace(/\s/g, " ");
describe("formatUAH", () => {
    it("копійки в гривні", () => assert.equal(norm(formatUAH(199000)), "1 990 ₴"));
    it("нуль", () => assert.equal(norm(formatUAH(0)), "0 ₴"));
    it("округлення", () => assert.equal(norm(formatUAH(19950)), "200 ₴"));
    it("мільйон", () => assert.equal(norm(formatUAH(100000000)), "1 000 000 ₴"));
});
