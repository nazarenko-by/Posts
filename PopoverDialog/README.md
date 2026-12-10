# PopoverDialog — модалка без JS: `<dialog>` і `popover` проти Radix Dialog

Пост #264 @nby.frontend. Перевірка 10.12.2026: Playwright 1.63 — Chromium 158, Firefox 155, WebKit 26.6; @radix-ui/react-dialog 1.3.4, React 19.3.1, esbuild 0.28.2.

![preview](preview.png)

## Три варіанти однієї модалки (`public/`)

| файл | як відкривається | JS |
|---|---|---|
| `native.html` | `<button commandfor="checkout" command="show-modal">` + `<dialog closedby="any">` | **0 рядків** |
| `popover.html` | `<button popovertarget="checkout">` + `<div popover>` | 0 рядків |
| `radix.html` | `@radix-ui/react-dialog` (`src/radix.jsx`) | React + Radix |

Блокування прокрутки фону для `<dialog>` — один рядок у `style.css`: `html:has(dialog[open]:modal) { overflow: hidden; }`.

## Перевірки (`scripts/a11y.mjs` → `a11y.json`)

Однаково в усіх трьох рушіях:

| | Radix | `<dialog>` | `popover` |
|---|---|---|---|
| Esc закриває | ✓ | ✓ | ✓ |
| фокус переходить у модалку | ✓ | ✓ | ✗ |
| фон недоступний (клік по кнопці на фоні не спрацьовує) | ✓ | ✓ | ✗ |
| клік по фону закриває | ✓ | ✓ (`closedby="any"`) | ✓ |
| фокус повертається на кнопку | ✓ | ✓ | ✓ |
| фон не прокручується | ✓ | ✓ (1 рядок CSS) | ✗ |
| роль `dialog` в дереві доступності | ✓ | ✓ | ✓ (`role="dialog"`) |

Нюанс: у Radix Tab ходить по колу лише всередині модалки. У `<dialog>` у Chromium і WebKit фокус після останньої кнопки йде в панель браузера (`document.activeElement` = `body`), але **не** на елементи сторінки за модалкою; у Firefox — по колу.

## Вага JS (`scripts/size.sh`, esbuild `--minify`, gzip -9)

| | min | gzip |
|---|---|---|
| Radix Dialog без React | 43,7 KB | **15,0 KB** |
| уся `radix.html` з React і react-dom | 262,7 KB | 82,2 KB |
| `<dialog>` / `popover` | 0 | **0** |

## Підтримка (web-features explorer, грудень 2026)

- `<dialog>` — Chrome 37, Firefox 98, Safari 15.4; Baseline widely з 09.2024.
- `popover` — Chrome 116, Firefox 125, Safari 17; Baseline newly з 01.2025.
- `commandfor` / `command` — Chrome 135, Firefox 144, Safari 26.2; Baseline newly з 12.12.2025.
- `closedby` — Chrome 134, Firefox 141, **Safari — ні** (limited). У WebKit 26.6 від Playwright властивість є, у Safari — перевіряйте; без неї клік по фону модалку не закриє.

## Запуск

```bash
npm i
npm run browsers   # Chromium, Firefox, WebKit для Playwright
npm run check      # збірка radix.js, вага, перевірки → a11y.json
npm run dev        # переглянути сторінки
```
