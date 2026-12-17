# CirclePack — з чого складається код NBY Shop

Пост #270 @nby.frontend. Circle packing на D3: кожне коло — файл, площа — рядки коду, кола вкладені в папки. Дані — cloc по ShopProject (Next.js 16.5), 17.12.2026.

![preview](preview.png)

## Запуск

```bash
npm install
npm run dev
```

Клік по папці — зум усередину, клік по фону — назад, наведення на файл — рядки коду й коментарів.

![demo](demo.png)

## Дані

```bash
# у корені ShopProject
sh path/to/CirclePack/scripts/cloc.sh    # → src/cloc.json (cloc --by-file --json)
```

`src/main.js` будує з шляхів дерево папок, `d3.hierarchy(tree).sum((d) => d.code)` рахує розміри, `d3.pack().padding(4)` розкладає кола. `scripts/layout.mjs` — те саме в Node для Remotion-кадру (позиції заздалегідь).

## Що вийшло (cloc 2.12)

| папка | рядки коду | файлів |
|---|---|---|
| components/ | 2 263 (49%) | 23 |
| app/ | 1 235 | 22 |
| prisma/ | 510 (seed.ts 419 + schema.prisma 91) | 2 |
| lib/ | 434 | 20 |
| context/ | 124 | 2 |
| store/ | 35 | 1 |
| hooks/ | 10 | 1 |
| **разом** | **4 611** | **71** |

- Найбільший файл — `components/CheckoutForm.tsx`, 458 рядків (9,9% усього коду).
- Коментарів — 780 рядків (14,5% від коду й коментарів, кожен 7-й рядок); найбільша частка — `app/layout.tsx` (36%).
- Порожніх рядків — 516.

`import "d3-transition"` у `main.js` потрібен явно: без нього Vite 8 (Rolldown) викидав `selection.transition()` як невикористаний side-effect.
