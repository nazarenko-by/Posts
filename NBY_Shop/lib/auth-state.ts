// Пост #233 — тип і початковий стан форми входу живуть окремо від Zod-схем
// (lib/auth-schema.ts). AuthForm ("use client") імпортує initialAuthState —
// якби він лежав поруч зі схемами, бандлер тягнув би в браузер увесь zod
// (~381 KB на /auth). Тут жодного import з "zod" — лише дані й типи.

export type AuthFields = "name" | "email" | "password" | "form";

export type AuthState = {
	status: "idle" | "invalid" | "error";
	errors: Partial<Record<AuthFields, string>>;
};

export const initialAuthState: AuthState = { status: "idle", errors: {} };
