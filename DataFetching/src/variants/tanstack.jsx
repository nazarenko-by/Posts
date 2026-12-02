// TanStack Query 5 - налаштування за замовчуванням (staleTime 0, refetchOnWindowFocus, gcTime 5 хв).
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
const client = new QueryClient();
const get = (url) => () => fetch(url).then((r) => r.json());
export const useProducts = () => useQuery({ queryKey: ["products"], queryFn: get("/api/products") });
export const useProduct = (id) => useQuery({ queryKey: ["product", id], queryFn: get(`/api/products/${id}`) });
export const Provider = ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
