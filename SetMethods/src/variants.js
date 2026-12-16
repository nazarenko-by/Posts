// Варіанти операцій над множинами id товарів. Вхід: a, b - Set; aa, ba - ті самі дані масивами.
import { intersection as _intersection, union as _union, difference as _difference } from "lodash-es";

export const OPS = {
  intersection: {
    "Set.intersection": ({ a, b }) => a.intersection(b),
    "цикл + has": ({ a, b }) => { const r = new Set(); for (const x of a) if (b.has(x)) r.add(x); return r; },
    "lodash": ({ aa, ba }) => _intersection(aa, ba),
    "filter + includes": ({ aa, ba }) => aa.filter((x) => ba.includes(x)),
  },
  union: {
    "Set.union": ({ a, b }) => a.union(b),
    "new Set([...a, ...b])": ({ a, b }) => new Set([...a, ...b]),
    "lodash": ({ aa, ba }) => _union(aa, ba),
    "filter + includes": ({ aa, ba }) => aa.concat(ba.filter((x) => !aa.includes(x))),
  },
  difference: {
    "Set.difference": ({ a, b }) => a.difference(b),
    "цикл + has": ({ a, b }) => { const r = new Set(); for (const x of a) if (!b.has(x)) r.add(x); return r; },
    "lodash": ({ aa, ba }) => _difference(aa, ba),
    "filter + includes": ({ aa, ba }) => aa.filter((x) => !ba.includes(x)),
  },
};

// Дані: id товарів «p<number>», два набори по n з перетином 50% (детерміновано).
export function makeData(n) {
  const aa = Array.from({ length: n }, (_, i) => `p${i}`);
  const ba = Array.from({ length: n }, (_, i) => `p${i + n / 2}`);
  return { aa, ba, a: new Set(aa), b: new Set(ba) };
}
