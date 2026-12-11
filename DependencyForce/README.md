# DependencyForce — 472 пакети NBY Shop: хто що тягне

Пост #265 @nby.frontend. Force graph на D3 з `package-lock.json` магазину (Next.js 16.5.0), 11.12.2026.

![preview](preview.png)

## Запуск

```bash
npm install
npm run dev
```

Перетягуй вузли, крути колесо для зуму, наводь — підказка «пакет@версія · dev/продакшн · через кого». Перемикач: усі / лише продакшн / поліфіли.

![demo](demo.png)

## Дані (`scripts/graph.mjs`)

```bash
node scripts/graph.mjs path/to/package-lock.json darwin arm64   # → graph.json
```

- Резолвинг як у Node: залежність `X` пакета за шляхом `p` шукається в `p/node_modules/X`, потім вище по дереву, до `node_modules/X`.
- Обхід від кореня (`dependencies` + `devDependencies`), далі `dependencies` + `optionalDependencies`; опційні пакети під іншу ОС/CPU пропускаються. Peer-залежності не враховуються.
- «Продакшн» — усе, що досяжне з `dependencies` кореня (як `npm ci --omit=dev`).
- Колір — пряма залежність, через яку пакет потрапив у проєкт; «спільні» — пакети, які тягнуть кілька прямих залежностей.

## Що вийшло (macOS arm64)

- 585 записів у lock-файлі → **472** встановлених пакети, 966 зв'язків, 27 прямих залежностей (12 + 15 dev).
- У продакшн — **57**, лише для розробки — 415.
- Скільки тягне пряма залежність (у дужках — лише через неї): eslint-config-next **248 (224)** · eslint 86 (72) · prisma 35 (33) · lint-staged 32 (30) · @tailwindcss/postcss 30 (19) · cmdk 26 (26) · next 20 (14).
- 105 пакетів — поліфіли родини es-shims (`es-abstract`, `call-bind`, `is-*`, `object.*`, `array.prototype.*` …), усі в dev; найпопулярніші вузли — `call-bound` (40 залежних), `es-errors` (36), `call-bind` (28).
- cmdk тягне `@radix-ui/react-dialog` і ще 24 пакети — усі в продакшн.

Для Remotion-кадру позиції пораховано заздалегідь: `scripts/layout.mjs` (d3-force 3, 600 тиків, сід 42) → `scripts/layout.json`.
