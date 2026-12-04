# UaSitesWeight — з чого складаються сторінки Дії, Нової пошти і monobank

Пост #259 @nby.frontend. Замір 04.12.2026, Chromium 153.0.8010.12 (Playwright).

![preview](preview.png)

## Що міряли

Лише публічні сторінки, без логіну, кліків і обходу захисту:

| сайт | головна | внутрішня |
|---|---|---|
| Дія | `https://diia.gov.ua/` | `/services/reyestraciya-fop` |
| Нова пошта | `https://novaposhta.ua/` | `/shipping-cost` |
| monobank | `https://monobank.ua/` | `/deposit` |

## Методика (`scripts/bench.mjs`)

- Телефон: 390×844, DPR 3, мобільний UA, CPU ×4 (CDP `Emulation.setCPUThrottlingRate`).
- Кеш вимкнено, новий контекст на кожне завантаження; сторінка + 6 с після `load`.
- Мережа **не емулюється** — реальна, з дата-центру в США. Тому в пості вага, а не час.
- Байти — `Network.loadingFinished.encodedDataLength` (як по мережі, зі стисненням).
- «Трекери» — запити до доменів аналітики й реклами: Google Tag Manager / Analytics / DoubleClick / Ads, Facebook, TikTok, Microsoft Clarity, LinkedIn, eSputnik, Cloudflare Insights (регулярка `TRACKER` у скрипті).
- Покриття JS — `page.coverage` (лише перший прогін; частка коду, що не виконався до кінця заміру).
- Стек — ознаки в сторінці: `__vue_app__.version`, `__NUXT_DATA__`, `jQuery.fn.jquery`, шляхи `/combine/`, `/plugins/` і `diia-october-prod` (October CMS), `assets/index-[hash].js` з `type="module"` (схоже на Vite).
- 5 прогонів, медіана.

## Результат (медіана з 5)

| сторінка | разом | трекери | JS сайту | фото | відео | трекери в JS | запитів | доменів трекерів |
|---|---|---|---|---|---|---|---|---|
| Дія, головна | 8 845 KB | 760 | 224 | 6 003 | 1 565 | 77% | 56 | 6 |
| Дія, послуга | 1 184 KB | 760 | 155 | 17 | — | 83% | 34 | 6 |
| Нова пошта, головна | 3 610 KB | 1 186 | 516 | 1 583 | — | 70% | 160 | 15 |
| Нова пошта, тарифи | 2 181 KB | 990 | 700 | 185 | — | 58% | 151 | 15 |
| monobank, головна | 2 712 KB | 1 067 | 695 | 727 | — | 60% | 121 | 14 |
| monobank, депозит | 2 442 KB | 1 066 | 1 047 | 112 | — | 50% | 103 | 14 |

Стек: Дія — October CMS + jQuery 3.7.1 (Cloudflare); Нова пошта — Nuxt + Vue 3.5.47; monobank — Vue 3.5.26, збірка схожа на Vite.

Головна Дії: фото слайдера послуг вантажаться оригіналами (до 6907×4610 px, найбільше — 1,7 MB).

LCP / TBT у `results.json` є, але з дата-центру в США вони не відповідають досвіду користувача в Україні — у пост не йшли.

## Пастка

`performance.getEntriesByType("resource")[i].transferSize` дорівнює 0 для ресурсів з інших доменів без `Timing-Allow-Origin` — у консолі більшість трекерів «нічого не важать». Тому замір — через Chrome DevTools Protocol.

## Обмеження

- Знімок на 04.12.2026; сайти й набір трекерів змінюються.
- Без взаємодії з банером згоди на cookies (якщо він є) — що вантажиться після кліку, не враховано.
- Межа «трекер / не трекер» — за доменом; власні CDN компаній (site-assets.novapost.com, icons.monobank.com.ua) рахуються як «не трекери».

## Запуск

```bash
RUNS=5 node scripts/bench.mjs   # Playwright + Chromium → results.json
```
