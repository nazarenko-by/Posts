// fetch + useEffect - як пишуть без бібліотеки: кожен компонент сам вантажить свої дані, кешу немає.
import { useEffect, useState } from "react";
function useJson(url) {
    const [data, setData] = useState(null);
    useEffect(() => {
        let alive = true;
        fetch(url).then((r) => r.json()).then((d) => { if (alive) setData(d); });
        return () => { alive = false; };
    }, [url]);
    return { data };
}
export const useProducts = () => useJson("/api/products");
export const useProduct = (id) => useJson(`/api/products/${id}`);
export const Provider = ({ children }) => children;
