// Стеля клієнта: найпростіша відповідь «ok» на Bun - скільки запитів/с видає autocannon на одному ядрі (~48 тис.).
Bun.serve({ port: 3100, hostname: "127.0.0.1", fetch: () => new Response("ok") });
