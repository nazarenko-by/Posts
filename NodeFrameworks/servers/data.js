// Відповідь каталогу NBY Shop: 24 товари (~5 KB JSON). Однакова для всіх серверів.
export const products = Array.from({ length: 24 }, (_, i) => ({
    id: `p${i}`, slug: `product-${i}`, title: `Товар №${i}`, category: "hoodies", priceUAH: 199000 + i * 100,
    compareAt: i % 4 === 0 ? 249000 : null, rating: 4.6, badge: i % 7 === 0 ? "new" : null, image: `/img/${i}.webp`, stock: 12,
}));
export const catalog = (page) => ({ page, total: 2000, items: products });
export const PORT = Number(process.env.PORT || 3000);
