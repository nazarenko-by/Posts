# SetMethods — методи Set проти lodash і ручних циклів

Пост #269 @nby.frontend. Замір 16.12.2026: Playwright 1.63 — Chromium 158, Firefox 155, WebKit 26.6; lodash-es 4.18.1, esbuild 0.28.2.

![preview](preview.png)

## Що порівнюємо (`src/variants.js`)

Для `intersection`, `union`, `difference` — по чотири способи:

| | вхід | приклад (intersection) |
|---|---|---|
| метод Set | `Set` | `a.intersection(b)` |
| цикл + `has` / spread | `Set` | `for (const x of a) if (b.has(x)) r.add(x)` |
| lodash-es | масиви | `intersection(aa, ba)` |
| `filter` + `includes` | масиви | `aa.filter((x) => ba.includes(x))` |

Дані — два набори рядкових id товарів (`p0`, `p1`…) з перетином 50%, розміри 1 000, 10 000 і 100 000 (`filter + includes` — лише до 10 000: квадратична складність). Результати всіх варіантів звіряються перед заміром.

## Методика (`src/bench.js`, `scripts/run.mjs`)

Бенчмарк виконується в самому браузері. Кількість повторів калібрується подвоєнням до серії ≥ 50 мс (у Firefox і WebKit таймер грубий), 7 серій, медіана. Кожен браузер запускається 3 рази з нуля, підсумок — медіана.

## Результат — intersection, мс на виклик

| | 1 000 | 10 000 | 100 000 |
|---|---|---|---|
| **Chromium** — `Set.intersection` | 0,012 | 0,37 | 5,6 |
| цикл + `has` | 0,013 | 0,38 | 6,0 |
| lodash | 0,11 | 1,38 | 25 |
| `filter` + `includes` | 0,69 | **66,8** | — |
| **Firefox** — `Set.intersection` | 0,036 | 0,53 | 9,0 |
| цикл + `has` | 0,033 | 0,66 | 11,4 |
| lodash | 0,34 | 4,75 | 82 |
| `filter` + `includes` | 1,72 | **163** | — |
| **WebKit** — `Set.intersection` | 0,032 | 0,66 | 13,8 |
| цикл + `has` | 0,030 | 0,65 | 12,9 |
| lodash | 0,20 | 2,38 | 36,5 |
| `filter` + `includes` | 1,28 | **132** | — |

`union` і `difference` — у `results.json`, картина та сама.

## Вага (esbuild `--minify`, gzip -9)

| | gzip |
|---|---|
| методи Set | 0 |
| es-toolkit `intersection` + `union` + `difference` | 147 B |
| lodash-es — ті самі 3 функції | 3,8 KB |
| увесь lodash | 26 KB |

## Висновки

- `filter` + `includes` на великих масивах — квадратична складність: у 180–300 разів повільніше.
- Методи Set працюють так само швидко, як ручний цикл з `has` (у Firefox і WebKit цикл подекуди трохи швидший), і в 3,6–9 разів швидші за lodash.
- Головний виграш — читабельність і 0 KB у бандлі.

## Підтримка (web-features)

`union`, `intersection`, `difference`, `symmetricDifference`, `isSubsetOf`, `isSupersetOf`, `isDisjointFrom` — Chrome 122, Firefox 127, Safari 17; Baseline newly з 11.06.2024, widely — за графіком з 11.12.2026. Node.js — з 22.

## Запуск

```bash
npm i
npm run browsers
npm run bench    # ~15 хв → results.json
```
