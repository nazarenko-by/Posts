# HasSelector — форма з валідацією без JS-стану: `:has()` і `:user-invalid`

Пост #267 @nby.frontend. Перевірка 14.12.2026: Playwright 1.63 — Chromium 158, Firefox 155, WebKit 26.6; для порівняння ваги — React 19.3.1, react-hook-form 7.93.0, esbuild 0.28.2.

![preview](preview.png)

## Що в `public/` (0 рядків JS)

- **Помилка після взаємодії:** `.field:has(input:user-invalid) .error { display: block }` — при завантаженні помилок не видно, вони з'являються після того, як людина попрацювала з полем.
- **Підсумок «Виправ полів: N»:** `input:user-invalid { counter-increment: errors }` + `.summary::after { content: counter(errors) }`; сам підсумок — `form:has(:user-invalid) .summary`.
- **Умовне поле:** `form:has(#courier:checked) .address { display: grid }`.
- **Кнопка:** `form:has(:invalid) button { opacity: .5 }`.
- Правила — у HTML: `required`, `minlength`, `type="email"`, `pattern="\+380\d{9}"`. Відправку з помилками блокує браузер.

## Перевірки (`scripts/check.mjs` → `check.json`, скріншоти в `shots/`)

11 перевірок — **11 з 11** у Chromium, Firefox і WebKit: немає помилок при завантаженні · кнопка напівпрозора, поки форма невалідна · помилка email після blur · підсумок показано · необроблене поле не підсвічено · адреса прихована · адреса з'являється після галочки · помилка зникає після виправлення · підсумок зникає · спроба відправки підсвічує всі невалідні поля · відправку заблоковано.

![demo](demo.png)

## Вага (`scripts/size.sh`, esbuild `--minify`, gzip -9)

| | gzip |
|---|---|
| React + react-dom | 68,8 KB |
| та сама форма на React Hook Form (`src/rhf.jsx`) | 82,6 KB (+13,8 KB) |
| версія на `:has()` | **0 KB JS**, `style.css` 0,98 KB |

## Чого CSS не вміє

- Зробити поле обов'язковим лише коли воно видиме — `required` ставить HTML, не CSS (тут адреса необов'язкова).
- Асинхронні перевірки («email уже зайнятий») і складні залежності між полями — це вже JS.

## Підтримка (web-features explorer)

- `:has()` — Chrome 105, Firefox 121, Safari 15.4; Baseline widely з 19.06.2026.
- `:user-valid` / `:user-invalid` — Chrome 119, Firefox 88, Safari 16.5; Baseline widely з 02.05.2026.

## Запуск

```bash
npm i
npm run dev        # форма
npm run browsers && npm run check
npm run size
```
