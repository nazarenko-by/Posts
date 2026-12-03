"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

// app/layout.tsx лишається Server Component, а next-themes сам — client-only
// (читає/пише localStorage, вставляє inline-скрипт до гідратації) — тому
// тонка client-обгортка тут, а не прямий імпорт у layout.tsx.
//
// attribute="data-theme" — навмисно, а не стандартний shadcn клас ".dark":
// наш globals.css з епізоду 1 вже написаний під [data-theme="dark"]
// (1:1 з дизайн-кітом), тож next-themes просто вмикається в готову розмітку.
//
// scriptProps — обхід попередження React 19 «Encountered a script tag while
// rendering React component» (next-themes 0.4.6, issues #385/#387, офіційного
// фіксу немає). На сервері скрипт рендериться звичайним — він виконується з
// SSR-HTML ще до гідратації й ставить data-theme без спалаху. На клієнті React
// бачить type="application/json" і не лається; розбіжність атрибута не шумить,
// бо next-themes сам ставить на <script> suppressHydrationWarning.
const themeScriptProps = typeof window === "undefined" ? undefined : ({ type: "application/json" } as const);

export function ThemeProvider({ children, ...props }: ComponentProps<typeof NextThemesProvider>) {
	return (
		<NextThemesProvider
			attribute="data-theme"
			defaultTheme="system"
			enableSystem
			scriptProps={themeScriptProps}
			{...props}
		>
			{children}
		</NextThemesProvider>
	);
}
