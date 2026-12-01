import assert from "node:assert/strict";
import { digitsOnly, formatCardNumber, formatExpiry, detectCardBrand, isLuhnValid, isExpiryValid } from "../src/card.ts";

describe("card", () => {
    it("digitsOnly прибирає все, крім цифр", () => assert.equal(digitsOnly("4242 4242-42"), "4242424242"));
    it("formatCardNumber групує по 4", () => assert.equal(formatCardNumber("4242424242424242"), "4242 4242 4242 4242"));
    it("formatCardNumber обрізає до 19 цифр", () => assert.equal(formatCardNumber("1".repeat(25)).replace(/ /g, "").length, 19));
    it("formatExpiry ставить слеш", () => assert.equal(formatExpiry("1229"), "12/29"));
    it("formatExpiry без слеша на 2 цифрах", () => assert.equal(formatExpiry("12"), "12"));
    it("detectCardBrand VISA", () => assert.equal(detectCardBrand("4242"), "VISA"));
    it("detectCardBrand MASTERCARD", () => assert.equal(detectCardBrand("5555"), "MASTERCARD"));
    it("detectCardBrand null", () => assert.equal(detectCardBrand("9999"), null));
    it("Luhn: валідна тестова картка", () => assert.ok(isLuhnValid("4242424242424242")));
    it("Luhn: змінена остання цифра", () => assert.ok(!isLuhnValid("4242424242424241")));
    it("Luhn: закоротка", () => assert.ok(!isLuhnValid("4242")));
    it("Luhn: не цифри", () => assert.ok(!isLuhnValid("4242abcd42424242")));
    it("expiry: майбутнє", () => assert.ok(isExpiryValid("12/39")));
    it("expiry: минуле", () => assert.ok(!isExpiryValid("01/20")));
    it("expiry: 13-й місяць", () => assert.ok(!isExpiryValid("13/30")));
    it("expiry: формат", () => assert.ok(!isExpiryValid("1230")));
});
