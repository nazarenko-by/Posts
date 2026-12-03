// Пост #233 — стан форми оформлення окремо від Zod-схеми (lib/checkout-schema.ts).
// CheckoutForm ("use client") імпортує initialCheckoutState — якби він лежав
// поруч зі схемою, бандлер тягнув би в браузер увесь zod (~381 KB на /checkout).
// import type стирається при збірці, тож zod сюди не потрапляє.
import type { CheckoutFields } from "@/lib/checkout-schema";

// Епізод 13 — заповнюється лише коли status === "success": дані для
// s_success-екрана (COMPONENTS.md), зібрані з реального Order-запису
// (номер рахується з orderSeq, решта — echo того, що фактично записалось
// у БД, не того, що прийшло у формі).
export type CheckoutOrderSummary = {
	number: string;
	city: string;
	address: string;
	shippingLabel: string;
	paymentLabel: string;
	totalUAH: number;
};

export type CheckoutState = {
	status: "idle" | "invalid" | "success" | "declined";
	errors: Partial<Record<CheckoutFields, string>>;
	declineMessage?: string;
	order?: CheckoutOrderSummary;
};

export const initialCheckoutState: CheckoutState = { status: "idle", errors: {} };
