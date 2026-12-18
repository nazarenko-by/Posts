# ScrollTimeline — індикатор читання на CSS scroll-driven animations

Пост #271 @nby.frontend. Замір 18.12.2026: Playwright 1.63 — Chromium 158, Firefox 155, WebKit 26.6.

![preview](preview.png)

## Код

```css
.bar {
  position: fixed; top: 0; left: 0; right: 0; height: 10px;
  transform-origin: 0 50%;
  animation: grow linear both;
  animation-timeline: scroll(root block); /* прогрес = прокрутка сторінки */
}
@keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }

/* браузер без підтримки: ховаємо смугу, а не показуємо повну */
@supports not (animation-timeline: scroll()) { .bar { display: none; } }
```

Порівняння — класичний `scroll`-слухач + `requestAnimationFrame` (`public/js-only.html`).

| файл | що всередині |
|---|---|
| `public/index.html` | обидві смуги: зелена — CSS, червона — JS |
| `public/css-only.html` | лише CSS-смуга, 0 рядків JS для індикатора |
| `public/js-only.html` | лише JS-смуга, лічильник викликів `window.__jsCalls` |

## Запуск

```bash
npm i && npm run browsers
npm run check      # → check.json
npm run serve      # відкрити public/index.html і прокрутити
```

## Результат (`check.json`)

**Коректність** — `scaleX` смуги при прокрутці на 0 / 25 / 50 / 75 / 100%:

| | підтримка | scaleX |
|---|---|---|
| Chromium 158 | ✅ | 0 / 0,25 / 0,5 / 0,75 / 1 |
| WebKit 26.6 | ✅ | 0 / 0,25 / 0,5 / 0,75 / 1 |
| Firefox 155 | ❌ | смуга схована через `@supports` |

**Головний потік** — Chromium 158, CPU ×4, 60 кроків колесом по 100 px, медіана з 5 запусків (`Performance.getMetrics` → `ScriptDuration`):

| | викликів JS | час JS |
|---|---|---|
| CSS `scroll()` | 0 | 0,0 мс |
| JS scroll-слухач | 60 | 29,5 мс (22–34) |

## Чесно

- 29,5 мс на 60 подій — це не «гальмує», це ціна, яку платить головний потік. Вона стає помітною, коли він і так зайнятий (гідратація, важкий рендер).
- Те, що CSS-анімація йде поза головним потоком і не смикається під час важкого JS, — це твердження [Chrome docs](https://developer.chrome.com/docs/css-ui/scroll-driven-animations), а не наш замір: у headless-режимі показати ривки не вдалося.
- CSS-сторінка коротша (менше тексту), тому прокрутилась до кінця раніше (4 453 px проти 6 000) — на кількість викликів JS це не впливає: їх там 0.
- Підтримка: Chrome 115, Safari 26, Firefox 159 (27.10.2026) — Baseline newly available з 27.10.2026. У Firefox 155 з Playwright її ще немає.
