# NBY Frontend — Posts

Код до постів [@nby.frontend](https://www.instagram.com/nby.frontend/) ([Instagram](https://www.instagram.com/nby.frontend/) · [Threads](https://www.threads.com/@nby.frontend)).

**Як користуватись:** у коментарях до візуальних постів є ключове слово (наприклад `Treemap`) — це назва папки в цьому репозиторії. Відкрий папку, запусти `npm install && npm run dev`.

```bash
cd Treemap
npm install
npm run dev
```

Коміти позначені номером поста: `post_NNN: Ключ — опис`.

## 🆕 Візуальний каталог (D3 / Canvas)

Кожна папка — один візуальний результат + код. З поста 206.

| Ключ | Що це |
|------|-------|
| [Beeswarm](Beeswarm) | Beeswarm на D3 |
| [BumpChart](BumpChart) | Bump chart на D3 |
| [BundleMap](BundleMap) | Що насправді вантажить браузер на кожній сторінці мого NBY Shop |
| [CirclePack](CirclePack) | Circle packing: 4 611 рядків коду NBY Shop по папках і файлах |
| [DependencyForce](DependencyForce) | Force graph: 472 пакети NBY Shop з package-lock.json — хто що тягне |
| [GaugeKpi](GaugeKpi) | напівкруглий **gauge** (спідометр зі стрілкою, зонами й міткою цілі) і **donut** (з чого складається ціле) на D3 |
| [HeatmapCalendar](HeatmapCalendar) | Heatmap Calendar на D3 |
| [ImportChord](ImportChord) | хто кого імпортує в NBY Shop |
| [RadialCommits](RadialCommits) | Радіальний heatmap комітів на D3 |
| [Sankey](Sankey) | Sankey на D3 |
| [Streamgraph](Streamgraph) | Streamgraph на D3 |
| [Sunburst](Sunburst) | Sunburst на D3 |
| [Treemap](Treemap) | Treemap на D3 |
| [UkraineMap](UkraineMap) | Choropleth-карта України на D3 |

## Візуалізації та алгоритми

| Папка | Опис |
|-------|------|
| [ArrayVSList](ArrayVSList) | Масив vs зв'язний список |
| [BarChart](BarChart) | Стовпчаста діаграма на D3 |
| [BigO](BigO) | Складність алгоритмів (Big O) |
| [BinarySearch/D3](BinarySearch/D3) | Бінарний пошук: анімація на D3 |
| [BinarySearch/TS](BinarySearch/TS) | Бінарний пошук: реалізація на TypeScript |
| [BubbleSort](BubbleSort) | Сортування бульбашкою на D3 |
| [ForceGraph](ForceGraph) | Force-directed граф |
| [LineChart](LineChart) | Лінійні графіки на D3 |
| [LinkedList](LinkedList) | Зв'язний список |
| [MergeSort](MergeSort) | Сортування злиттям |
| [ParticleSystem](ParticleSystem) | Система частинок на Canvas |
| [StackQueue](StackQueue) | Стек і черга |
| [SvgCanvasWebgl](SvgCanvasWebgl) | SVG vs Canvas vs WebGL |
| [SvgVsCanvas](SvgVsCanvas) | SVG vs Canvas |
| [Virtualized](Virtualized) | Список із 100 000 рядків логів, відрендерений двічі |

## Анімації

| Папка | Опис |
|-------|------|
| [AnimatePresence](AnimatePresence) | Поява/зникнення елементів |
| [ButtonHover](ButtonHover) | Ефекти `:hover` для кнопки |
| [CssVsJsAnimation](CssVsJsAnimation) | CSS vs JavaScript анімації |
| [DragDrop](DragDrop) | Drag & Drop у Framer Motion |
| [FlowField](FlowField) | Flow Field - практичне використання |
| [FramerMotion](FramerMotion) | Framer Motion |
| [Keyframes](Keyframes) | CSS `@keyframes` |
| [PageTransitions](PageTransitions) | Переходи між сторінками |
| [ReactSpring](ReactSpring) | react-spring |
| [RequestAnimationFrame](RequestAnimationFrame) | `requestAnimationFrame` |
| [Shaders](Shaders) | Hero-секція з живим WebGPU-фоном |

## HTML і CSS

| Папка | Опис |
|-------|------|
| [BackdropFilter](BackdropFilter) | `backdrop-filter` |
| [ClipPath](ClipPath) | `clip-path` |
| [CssGrid](CssGrid) | CSS Grid |
| [CssThemes](CssThemes) | Теми через custom properties |
| [CssWeight](CssWeight) | Скільки CSS (і JS) їде в браузер, якщо зверстати **ту саму сторінку** в Tailwind v4, CSS Modules і vanilla-extract? |
| [FlexboxVsGrid](FlexboxVsGrid) | Flexbox vs Grid |
| [FluidType](FluidType) | Один заголовок трьома способами: **`40px`**, **`2.5rem`** і **`clamp()`**. |
| [HasSelector](HasSelector) | Форма з валідацією без JS-стану: `:has()` і `:user-invalid` проти React Hook Form |
| [PopoverDialog](PopoverDialog) | Модалка без JS: `<dialog>` і `popover` проти Radix Dialog — вага й доступність |
| [ScrollTimeline](ScrollTimeline) | Індикатор читання без JS: `animation-timeline: scroll()` проти scroll-слухача |

## Швидкість сторінки

| Папка | Опис |
|-------|------|
| [Compression](Compression) | gzip, Brotli чи zstd на бандлі NBY Shop: розмір і час стискання |
| [FontLoading](FontLoading) | next/font, Google Fonts `<link>` чи системний шрифт: LCP і CLS |
| [ImageFormats](ImageFormats) | Одне фото в JPEG, WebP, AVIF і JPEG XL: скільки важить **однакова якість**? |
| [LoadingWaterfall](LoadingWaterfall) | Один і той самий лендінг (шапка з мобільним меню, hero, три картки, FAQ-акордеон), зібраний трьома способами |
| [UaSitesWeight](UaSitesWeight) | З чого складаються сторінки Дії, Нової пошти і monobank: вага, JS, трекери, фреймворк |

## JavaScript

| Папка | Опис |
|-------|------|
| [DateCompare](DateCompare) | Способи порівняння дат |
| [DeepCloneRace](DeepCloneRace) | structuredClone, JSON і lodash cloneDeep |
| [GroupBy](GroupBy) | Object.groupBy, reduce і lodash groupBy на 100 000 товарів |
| [LoopRace](LoopRace) | for, for...of, forEach, reduce, map на 1 000 000 елементів |
| [PromiseTimeline](PromiseTimeline) | Один дашборд, три запити, один із них падає |
| [SetMethods](SetMethods) | Методи Set (`union`, `intersection`, `difference`) проти lodash і ручних циклів у трьох браузерах |
| [StorageBrowsers](StorageBrowsers) | Той самий запис сховищ у Chromium, Firefox і WebKit |
| [StorageSpeed](StorageSpeed) | Запис 10 000 ключів: localStorage, IndexedDB, cookies |

## TypeScript і валідація

| Папка | Опис |
|-------|------|
| [EnumVsUnion](EnumVsUnion) | Один і той самий статус замовлення трьома способами — **enum**, **union-тип** і **об'єкт `as const`** |
| [TypecheckSpeed](TypecheckSpeed) | tsc на TypeScript 5.9 / 6.0 проти нативного 7.0 / 7.1 beta |
| [ValidatorRace](ValidatorRace) | Zod, Zod Mini, Valibot, ArkType на справжній схемі |
| [Zod](Zod) | Валідація з Zod |

## React та хуки

| Папка | Опис |
|-------|------|
| [ClientBundleDiff](ClientBundleDiff) | Скільки JS тримають на сервері Server Components у NBY Shop. Той самий магазин збирається двічі |
| [CompilerVsMemo](CompilerVsMemo) | Чи потрібен `useMemo`, коли є React Compiler? |
| [DataFetching](DataFetching) | fetch + useEffect, SWR, TanStack Query: скільки запитів і KB |
| [ReactD3Integration](ReactD3Integration) | Інтеграція D3 у React |
| [ReactPerformance](ReactPerformance) | Ре-рендери до і після оптимізації |
| [ReRenderRace](ReRenderRace) | Одне й те саме дерево магазину з 13 компонентів, зібране тричі: на **Zustand**, **Redux Toolkit** і **React Context** |
| [useDebounce](useDebounce) | Хук `useDebounce` |
| [useDeviceType](useDeviceType) | Хук `useDeviceType` |
| [UseEffectWaterfall](UseEffectWaterfall) | Один і той самий пошук по 72 frontend-пакетах, зроблений двічі ... |
| [useMediaQuery](useMediaQuery) | Хук `useMediaQuery` |
| [useWindowWidth](useWindowWidth) | Хук `useWindowWidth` |

## UI-бібліотеки та форми

| Папка | Опис |
|-------|------|
| [CVATailwind](CVATailwind) | class-variance-authority + Tailwind |
| [FormDialogToast](FormDialogToast) | Форма + діалог + toast |
| [RadixUI](RadixUI) | Radix UI |
| [ReactHookForm](ReactHookForm) | React Hook Form |
| [ShadcnUI](ShadcnUI) | shadcn/ui |
| [Storybook](Storybook) | Storybook для UI-кіту |

## Збірка, лінтери, тести

| Папка | Опис |
|-------|------|
| [BiomeVsEslint](BiomeVsEslint) | Biome замість ESLint + Prettier на справжньому проєкті |
| [BuildTime](BuildTime) | next build: Turbopack проти webpack на NBY Shop |
| [Knip](Knip) | Knip знаходить мертвий код |
| [OxlintVsBiome](OxlintVsBiome) | ESLint + Prettier, Biome і Oxlint + Oxfmt на одному справжньому проєкті |
| [PackageManagers](PackageManagers) | install NBY Shop: npm, pnpm, Yarn, Bun |
| [TestRunners](TestRunners) | Vitest, Jest і node:test на тестах NBY Shop |

## Бекенд і база даних

| Папка | Опис |
|-------|------|
| [NodeBunDeno](NodeBunDeno) | Той самий API магазину на Node, Bun і Deno: запити, старт, пам'ять |
| [NodeFrameworks](NodeFrameworks) | Express, Fastify, Hono: запитів на секунду |
| [PrismaVsDrizzle](PrismaVsDrizzle) | Prisma 6, Prisma 7 і Drizzle на SQLite-базі NBY Shop |

## Серії

| Папка | Опис |
|-------|------|
| [NBY_Shop](NBY_Shop) | «Магазин з нуля»: Next.js + Prisma, 18 епізодів |
| [CanvasFromScratch](CanvasFromScratch) | Canvas з нуля |
| [D3FromScratch](D3FromScratch) | D3 з нуля |
| [CodeReview](CodeReview) | Code review |
| [PRReview](PRReview) | PR review |
| [ReactPatterns](ReactPatterns) | Патерни React |
| [RefactorSeries](RefactorSeries) | Рефакторинг живого коду |
| [NodeBackend](NodeBackend) | Бекенд на Node для фронтендерів |

## Стек

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![D3.js](https://img.shields.io/badge/D3.js-F9A03C?style=flat&logo=d3.js&logoColor=white)