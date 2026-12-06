# GroupBy — Object.groupBy, reduce і lodash groupBy

Пост #260 @nby.frontend. Замір 06.12.2026: Node 22.23.4 (V8), lodash 4.18.1, es-toolkit 1.53.2, Linux.

![preview](preview.png)

## Що порівнюємо (`scripts/variants.mjs`)

Групування товарів за категорією, результат `{ [категорія]: товар[] }` (у `Map.groupBy` — `Map`):

| ключ | код |
|---|---|
| `objectGroupBy` | `Object.groupBy(items, (p) => p.category)` |
| `mapGroupBy` | `Map.groupBy(items, (p) => p.category)` |
| `forOf` | `for (const p of items) (out[p.category] ??= []).push(p)` |
| `reducePush` | `reduce` з мутацією акумулятора |
| `reduceSpread` | `reduce((acc, p) => ({ ...acc, [p.category]: [...(acc[p.category] ?? []), p] }), {})` |
| `lodash` | `groupBy(items, "category")` з `lodash/groupBy` |
| `esToolkit` | `groupBy(items, (p) => p.category)` з `es-toolkit` |

Дані — товари з 5 категоріями й частками, як у каталозі NBY Shop (`prisma/seed.ts`), детермінований генератор. `scripts/check.mjs` перевіряє, що всі сім варіантів дають однакові групи.

## Методика (`scripts/bench.mjs`, `scripts/one.mjs`)

- Кожна пара «варіант × розмір» — окремий процес Node, прив'язаний до одного ядра (`taskset -c 1`).
- Прогрів до 300 мс, далі 7 серій по ~150 мс; результат процесу — медіана серій.
- 3 раунди по черзі (interleaving), підсумок — медіана з 3 процесів.

## Результат — мс на один виклик

| | 100 | 1 000 | 10 000 | 100 000 |
|---|---|---|---|---|
| Object.groupBy | 0,0018 | 0,0153 | 0,220 | 3,05 |
| Map.groupBy | 0,0014 | 0,0137 | 0,178 | 2,48 |
| for...of | 0,0010 | 0,0094 | 0,177 | 2,38 |
| reduce + push | 0,0010 | 0,0095 | 0,218 | 2,85 |
| **reduce + spread** | 0,0133 | 0,350 | **21,3** | **11 720** |
| lodash.groupBy | 0,0015 | 0,0150 | 0,238 | 3,08 |
| es-toolkit | 0,0015 | 0,0153 | 0,247 | 2,98 |

`reduce + spread` — квадратична складність: кожен крок копіює весь накопичений об'єкт і масив своєї групи.

## Вага в бандлі (`bundle/`, esbuild `--bundle --minify`, gzip -9)

| | gzip |
|---|---|
| `Object.groupBy` | 0 (нативний) |
| `es-toolkit` groupBy | 158 B |
| `lodash-es` groupBy | 6,6 KB |
| `lodash/groupBy` | 8,8 KB |
| увесь `lodash` | 26 KB |

`groupBy` з lodash тягне за собою механізм «iteratee shorthand» (рядок/об'єкт замість функції), тому важить кілька KB.

## Підтримка

`Object.groupBy` / `Map.groupBy` — Chrome і Edge 117, Firefox 119, Safari 17.4; Baseline Widely available з 05.09.2026 ([web-features explorer](https://web-platform-dx.github.io/web-features-explorer/features/array-group)). Node.js — з 21.

## Запуск

```bash
npm install
npm run check
npm run bench   # потребує taskset (Linux); ~5 хв
npm run bundle
```
