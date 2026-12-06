// Шість способів згрупувати товари за категорією. Усі повертають { [категорія]: товар[] }
// (Map.groupBy - Map). Порядок товарів у групі - як у вхідному масиві.
import lodashGroupBy from "lodash/groupBy.js";
import { groupBy as esGroupBy } from "es-toolkit";

export const VARIANTS = {
  objectGroupBy: (items) => Object.groupBy(items, (p) => p.category),
  mapGroupBy: (items) => Map.groupBy(items, (p) => p.category),
  forOf: (items) => {
    const out = {};
    for (const p of items) (out[p.category] ??= []).push(p);
    return out;
  },
  reducePush: (items) =>
    items.reduce((acc, p) => {
      (acc[p.category] ??= []).push(p);
      return acc;
    }, {}),
  reduceSpread: (items) =>
    items.reduce((acc, p) => ({ ...acc, [p.category]: [...(acc[p.category] ?? []), p] }), {}),
  lodash: (items) => lodashGroupBy(items, "category"),
  esToolkit: (items) => esGroupBy(items, (p) => p.category),
};

// Категорії й частки - як у каталозі NBY Shop (prisma/seed.ts): 7 гаджетів, 3 одягу, 2 кружки, 2 аксесуари, 1 стікери.
const CATS = ["Гаджети", "Гаджети", "Гаджети", "Гаджети", "Гаджети", "Гаджети", "Гаджети", "Одяг", "Одяг", "Одяг", "Кружки", "Кружки", "Аксесуари", "Аксесуари", "Стікери"];
export function makeItems(n) {
  let s = 42;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    slug: `item-${i + 1}`,
    title: `Товар ${i + 1}`,
    category: CATS[Math.floor(rnd() * CATS.length)],
    priceUAH: 100 + Math.floor(rnd() * 2900),
    stock: Math.floor(rnd() * 50),
  }));
}
