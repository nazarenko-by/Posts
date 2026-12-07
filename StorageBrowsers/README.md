# StorageBrowsers — localStorage, IndexedDB і cookies у Chromium, Firefox і WebKit

Пост #261 @nby.frontend — продовження [StorageSpeed](../StorageSpeed) (#242). Замір 07.12.2026: Playwright 1.63 — Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6; headless, Linux, 2 ядра.

![preview](preview.png)

> **WebKit тут — збірка Playwright для Linux, не Safari на macOS/iOS.** IndexedDB і localStorage — частина самого WebKit, а cookies у цій збірці обробляє інший мережевий стек, ніж у Safari. Цифри cookies для Safari можуть бути зовсім іншими — їх не перевіряли.

## Методика

- `public/index.html` — той самий код, що в #242 (+ `runOne(name, n)` для запуску одного сценарію).
- `scripts/bench.mjs`: кожен запуск — новий браузер з чистим профілем на диску (`launchPersistentContext`), браузери по черзі.
  - localStorage / IndexedDB одна транзакція / IndexedDB ключ за ключем (await на кожен) — 10 000 ключів, ~60 байт, 5 запусків.
  - cookies — 250, 500, 1 000, 2 000, 4 000 записів (`document.cookie = …`), час = запис + перше читання `document.cookie`; 3 запуски.
- `scripts/persist.mjs` — скільки cookies лишається з 500: одразу, через 3 с, після reload, після перезапуску браузера.

## Результат — 10 000 ключів, медіана з 5

| | Chromium | Firefox | WebKit |
|---|---|---|---|
| localStorage | 50 мс | 47 мс | 24 мс |
| IndexedDB, одна транзакція | 494 мс | 440 мс | 582 мс |
| IndexedDB, ключ за ключем | 2 718 мс | 3 236 мс | **6 412 мс** |

## Cookies — запис + перше читання, медіана з 3

| записів | Chromium | Firefox | WebKit |
|---|---|---|---|
| 250 | 12 мс | 5 мс | 26 мс |
| 500 | 27 мс | 12 мс | 105 мс |
| 1 000 | 51 мс | 31 мс | 696 мс |
| 2 000 | 125 мс | 71 мс | 6 941 мс |
| 4 000 | 227 мс | 223 мс | **62 853 мс** |

10 000 cookies у WebKit не дочекались (з цим темпом — десятки хвилин).

Скільки лишилось із 500 (`persist.mjs`):

| | одразу | через 3 с | reload | перезапуск |
|---|---|---|---|---|
| Chromium | 159 | 159 | 159 | 159 |
| Firefox | 500 | 159 | 159 | 159 |
| WebKit (Linux) | 500 | 500 | 500 | 500 |

Chromium обрізає одразу, Firefox — із затримкою (`document.cookie` спершу показує всі), WebKit-збірка ліміту на домен не застосувала.

## Запуск

```bash
npm install
npm run browsers   # Chromium, Firefox і WebKit для Playwright
npm run bench      # ~15 хв, з них ~5 - cookies у WebKit
npm run persist
```
