// TanStack Query 5 зі staleTime 30 с - дані вважаються свіжими, повторних запитів при поверненні й фокусі немає.
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
const client = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } });
const get = (url) => () => fetch(url).then((r) => r.json());
export const useProducts = () => useQuery({ queryKey: ["products"], queryFn: get("/api/products") });
export const useProduct = (id) => useQuery({ queryKey: ["product", id], queryFn: get(`/api/products/${id}`) });
export const Provider = ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
