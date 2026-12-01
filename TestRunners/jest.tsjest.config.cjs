module.exports = { testMatch: ["<rootDir>/tests/**/*.test.ts"], transform: { "^.+\\.ts$": ["ts-jest", { tsconfig: "tsconfig.json", diagnostics: false }] }, testEnvironment: "node" };
