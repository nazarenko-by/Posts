import assert from "node:assert/strict";
import { checkoutSchema } from "../src/checkout-schema.ts";

const valid = { firstName: " Богдан ", lastName: "Наливайко", email: "b@nby.shop", phone: "+380501234567", city: "Харків",
    address: "Відділення №12", shipping: "nova_poshta", payment: "card", cardNumber: "4242 4242 4242 4242", cardExpiry: "12/39", cardCvc: "123" };
const errors = (input: unknown) => {
    const r = checkoutSchema.safeParse(input);
    return r.success ? [] : r.error.issues.map((i) => String(i.path[0]));
};

describe("checkoutSchema", () => {
    it("валідна форма", () => assert.deepEqual(errors(valid), []));
    it("trim імені", () => assert.equal(checkoutSchema.parse(valid).firstName, "Богдан"));
    it("коротке ім'я", () => assert.deepEqual(errors({ ...valid, firstName: "Б" }), ["firstName"]));
    it("email", () => assert.deepEqual(errors({ ...valid, email: "b@" }), ["email"]));
    it("телефон без +380", () => assert.deepEqual(errors({ ...valid, phone: "0501234567" }), ["phone"]));
    it("невідома доставка", () => assert.deepEqual(errors({ ...valid, shipping: "drone" }), ["shipping"]));
    it("невідома оплата", () => assert.deepEqual(errors({ ...valid, payment: "crypto" }), ["payment"]));
    it("Luhn картки", () => assert.deepEqual(errors({ ...valid, cardNumber: "4242 4242 4242 4241" }), ["cardNumber"]));
    it("термін у минулому", () => assert.deepEqual(errors({ ...valid, cardExpiry: "01/20" }), ["cardExpiry"]));
    it("CVC", () => assert.deepEqual(errors({ ...valid, cardCvc: "12" }), ["cardCvc"]));
    it("накладений платіж без картки", () => assert.deepEqual(errors({ ...valid, payment: "cod", cardNumber: undefined, cardExpiry: undefined, cardCvc: undefined }), []));
    it("кілька помилок разом", () => assert.equal(errors({ ...valid, firstName: "", email: "x", cardCvc: "" }).length, 3));
});
