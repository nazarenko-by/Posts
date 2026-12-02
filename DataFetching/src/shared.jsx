// Спільна частина трьох варіантів: роутер на history, розмітка сторінок. Відрізняється лише спосіб отримання даних
// (хуки useProducts / useProduct з src/variants/<варіант>.jsx).
import { useEffect, useState } from "react";

export function useRoute() {
    const [path, setPath] = useState(location.pathname);
    useEffect(() => {
        const on = () => setPath(location.pathname);
        addEventListener("popstate", on);
        return () => removeEventListener("popstate", on);
    }, []);
    return path;
}
export function go(to) { history.pushState(null, "", to); dispatchEvent(new PopStateEvent("popstate")); }

export function App({ useProducts, useProduct }) {
    const path = useRoute();
    const m = path.match(/^\/product\/(\d+)/);
    return (
        <div>
            <Header useProducts={useProducts} />
            {m ? <Product id={m[1]} useProduct={useProduct} /> : <Catalog useProducts={useProducts} />}
        </div>
    );
}

// шапка теж показує кількість товарів - другий компонент з тими самими даними, що й каталог
function Header({ useProducts }) {
    const { data } = useProducts();
    return <header data-testid="header">NBY Shop · товарів: {data ? data.items.length : "…"}</header>;
}

function Catalog({ useProducts }) {
    const { data } = useProducts();
    if (!data) return <p data-testid="loading">Завантаження…</p>;
    return (
        <ul data-testid="catalog">
            {data.items.map((p) => (
                <li key={p.id}><a href={`/product/${p.id}`} data-testid={`p-${p.id}`}
                    onClick={(e) => { e.preventDefault(); go(`/product/${p.id}`); }}>{p.title} · {p.priceUAH / 100} ₴</a></li>
            ))}
        </ul>
    );
}

function Product({ id, useProduct }) {
    const { data } = useProduct(id);
    if (!data) return <p data-testid="loading">Завантаження…</p>;
    return <article data-testid="product"><h1>{data.title}</h1><p>{data.reviews.length} відгуків</p></article>;
}
