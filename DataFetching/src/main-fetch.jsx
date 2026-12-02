import { createRoot } from "react-dom/client";
import { App } from "./shared.jsx";
import { useProducts, useProduct, Provider } from "./variants/fetch.jsx";
createRoot(document.getElementById("root")).render(<Provider><App useProducts={useProducts} useProduct={useProduct} /></Provider>);
