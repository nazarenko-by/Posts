# FontLoading — next/font, Google Fonts `<link>` чи системний шрифт

Пост #258 @nby.frontend. Замір 03.12.2026: головна NBY Shop, Next.js 16.3.5 (`next build` + `next start`), Chromium 153.0.8010.12 (Playwright).

![preview](preview.png)

## Знахідка

У production-збірці магазину шрифти Geist завантажувались (4 файли, 79,5 KB), але заголовок рендерився `-apple-system`, а кольори теми не застосовувались. Причини:

1. **Коментар у `app/globals.css`** містив `--color-*/` — послідовність `*/` закривала коментар посеред речення, решта рядків ставала невалідним CSS, і блок `@theme` випадав зі збірки (див. `variants/as-is.globals.css`).
2. **Змінні `next/font`** (`geistSans.variable`) стояли на `<body>`, а `--font-sans` визначається на `:root` — там змінна ще не існує. Рішення: `className` зі змінними на `<html>` (або `@theme inline`).

## Варіанти (`variants/`)

| файл | що робить |
|---|---|
| `as-is.tsx` + `as-is.globals.css` | оригінал, зі зламаним коментарем |
| `next-font.tsx` | `next/font/google` (Geist, Geist Mono), змінні на `<html>` |
| `google-link.tsx` | `<link rel="preconnect">` + `fonts.googleapis.com/css2?…&display=swap` |
| `system.tsx` | `system-ui` / `ui-monospace`, без файлів шрифтів |

Для варіантів 2–4 використано виправлений `globals.css`.

## Методика (`scripts/bench.mjs`)

- Кожен варіант: підміна `app/layout.tsx` (і `globals.css`) → `next build` → `next start` (detached) → 5 холодних завантажень `/` → відновлення файлів.
- CDP: RTT 150 мс, 1,6 Мбіт/с вниз, CPU ×4, viewport 390×844.
- `PerformanceObserver`: FCP, LCP (останній кандидат), CLS; таймінги файлів шрифтів — з CDP Network.
- Медіана з 5.

## Результат

| варіант | FCP | LCP | CLS | шрифти | завантажені до |
|---|---|---|---|---|---|
| як було | 784 мс | 784 мс | 0 | 4 / 79,5 KB, не застосовані | 1 004 мс |
| next/font | 812 мс | **2 044 мс** | 0 | 5 / 94,2 KB, свій домен | 1 340 мс |
| Google Fonts | 612 мс | **2 072 мс** | 0 | CSS + 5 / 98,2 KB, 2 домени | 1 664 мс |
| системний | 596 мс | **596 мс** | 0 | 0 KB | — |

- next/font і Google Fonts по LCP відрізняються < 2 % — у межах шуму.
- Системний шрифт — ~3,4× швидший LCP на цьому профілі.
- CLS 0 у всіх: next/font додає fallback з `size-adjust`, Google — `display=swap` на цій сторінці не дав зсуву.

## Обмеження

- Сервер — localhost з емуляцією мережі; Google Fonts ішли через реальний інтернет (і проксі), тож їх затримки не ідентичні емульованим.
- Одна сторінка, один пристрій-профіль, 5 прогонів.

## Запуск

```bash
# у корені NBY Shop, з робочою БД (DATABASE_URL, AUTH_SECRET)
node path/to/FontLoading/scripts/bench.mjs
```
