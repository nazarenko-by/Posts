import assert from "node:assert/strict";
import { slugify } from "../src/slugify.ts";

describe("slugify", () => {
    it("транслітерує кирилицю", () => assert.equal(slugify("Худі"), "khudi"));
    it("лапки випадають", () => assert.equal(slugify("Худі «It works on my machine»"), "khudi-it-works-on-my-machine"));
    it("ґ, є, ї, щ", () => assert.equal(slugify("ґанок єнот їжак щука"), "ganok-ienot-izhak-shchuka"));
    it("апостроф", () => assert.equal(slugify("м'ята"), "miata"));
    it("кілька пробілів", () => assert.equal(slugify("чашка   кава"), "chashka-kava"));
    it("дефіси на краях", () => assert.equal(slugify("  -мерч-  "), "merch"));
    it("латиниця з діакритикою", () => assert.equal(slugify("Café"), "cafe"));
    it("цифри лишаються", () => assert.equal(slugify("Футболка 2026"), "futbolka-2026"));
    it("порожній рядок", () => assert.equal(slugify(""), ""));
    it("лише символи", () => assert.equal(slugify("!!!"), ""));
});
