// node:test: робимо describe/it глобальними, як у Jest і Vitest (тести однакові для всіх трьох)
import { describe, it } from "node:test";
globalThis.describe = describe;
globalThis.it = it;
