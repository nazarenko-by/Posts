import assert from "node:assert/strict";
import { signUpSchema, signInSchema } from "../src/auth-schema.ts";

describe("auth schemas", () => {
    it("реєстрація: валідна", () => assert.ok(signUpSchema.safeParse({ name: "Богдан", email: "B@NBY.shop", password: "12345678" }).success));
    it("реєстрація: email у нижній регістр", () => assert.equal(signUpSchema.parse({ name: "Богдан", email: " B@NBY.shop ", password: "12345678" }).email, "b@nby.shop"));
    it("реєстрація: короткий пароль", () => assert.ok(!signUpSchema.safeParse({ name: "Богдан", email: "b@nby.shop", password: "123" }).success));
    it("реєстрація: коротке ім'я", () => assert.ok(!signUpSchema.safeParse({ name: "Б", email: "b@nby.shop", password: "12345678" }).success));
    it("вхід: порожній пароль", () => assert.ok(!signInSchema.safeParse({ email: "b@nby.shop", password: "" }).success));
    it("вхід: валідний", () => assert.ok(signInSchema.safeParse({ email: "b@nby.shop", password: "x" }).success));
});
