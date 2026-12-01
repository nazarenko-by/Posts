# TestRunners — Vitest, Jest і node:test на тестах NBY Shop

Пост #256 @nby.frontend. Замір 01.12.2026: Node 22.23, vitest 5.1.2, jest 30.5.2 (+ @swc/jest 0.2.39 / ts-jest 29.4.15), node:test, Linux, 2 ядра.

![preview](preview.png)

## Тести

`src/` — копії модулів магазину (card, slugify, order-number, format, pricing, checkout/auth/product-схеми, jwt). `tests/` — 9 файлів, 68 тестів на `node:assert/strict` з глобальними `describe/it`, тож тіла однакові для всіх раннерів (для node:test глобали ставить `setup-node.mjs`).

Другий розмір — ті самі 9 файлів, скопійовані ×10: 90 файлів, 680 тестів (`scripts/bench.mjs` створює й прибирає копії сам).

## Результат (стіна від старту процесу, порожній кеш, медіана з 5)

| | 9 файлів | 90 файлів | 90 файлів, другий запуск |
|---|---|---|---|
| Vitest | 1,24 с | 9,64 с | 9,67 с |
| **Vitest `--no-isolate`** | **0,55 с** | **0,92 с** | 0,91 с |
| Jest + @swc/jest | 0,64 с | 2,23 с | 2,13 с |
| Jest + ts-jest | 2,88 с | 8,60 с | 3,20 с |
| node:test | 0,74 с | 7,33 с | 7,45 с |

- Vitest за замовчуванням ізолює кожен тестовий файл — на 2 ядрах це ~100 мс на файл. Сам Vitest 5 у кінці прогону пише: «at least ~557ms faster with isolate: false».
- `isolate: false` (`--no-isolate`): файли ділять уже завантажені модулі. Якщо тести мокають модулі (`vi.mock`) або міняють глобальний стан без прибирання — вони впливатимуть один на одного.
- node:test за замовчуванням запускає кожен файл в окремому процесі.
- ts-jest типізує й компілює через TypeScript; з кешем — утричі швидше, але @swc/jest швидший і без кешу.

## Запуск

```bash
npm i
npm run test:vitest-fast   # або test:vitest / test:jest-swc / test:ts-jest / test:node
npm run bench              # ~6 хв → results.json
```
