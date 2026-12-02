// SWR 2 - налаштування за замовчуванням (revalidateOnFocus, dedupingInterval 2 с).
import useSWR from "swr";
const fetcher = (url) => fetch(url).then((r) => r.json());
export const useProducts = () => useSWR("/api/products", fetcher);
export const useProduct = (id) => useSWR(`/api/products/${id}`, fetcher);
export const Provider = ({ children }) => children;
