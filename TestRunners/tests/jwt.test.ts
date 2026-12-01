import assert from "node:assert/strict";
import { signJwt, verifyJwt } from "../src/jwt.ts";

const SECRET = "test-secret-test-secret-test-secret";
describe("jwt", () => {
    it("підпис і перевірка", () => assert.equal(verifyJwt(signJwt({ sub: "u1" }, SECRET, 60), SECRET)?.sub, "u1"));
    it("чужий секрет", () => assert.equal(verifyJwt(signJwt({ sub: "u1" }, SECRET, 60), "other-secret-other-secret-other"), null));
    it("прострочений токен", () => assert.equal(verifyJwt(signJwt({ sub: "u1" }, SECRET, -10), SECRET), null));
    it("зіпсований токен", () => assert.equal(verifyJwt("a.b.c", SECRET), null));
    it("підмінений payload", () => {
        const [h, , s] = signJwt({ sub: "u1" }, SECRET, 60).split(".");
        const p = Buffer.from(JSON.stringify({ sub: "admin", exp: 9e9 })).toString("base64url");
        assert.equal(verifyJwt(`${h}.${p}.${s}`, SECRET), null);
    });
});
