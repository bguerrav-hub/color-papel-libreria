@AGENTS.md

# Color&Papel

Tienda de una librería. Textos y nombres propios del código en español; el README explica cómo ejecutarla.

- `src/app/(tienda)`: páginas de clientes. `src/app/admin/(panel)`: panel. `src/server`: datos y reglas. `src/lib`: utilidades.
- El dinero se guarda en centésimos enteros (`priceCents`), también en monedas sin decimales.
- `precioVigente` (`src/lib/precio.ts`) es el único lugar que decide cuánto paga alguien.
- El stock cambia solo desde `src/server/pedidos.ts` (salvo el inicial de un producto nuevo) y cada cambio deja un `StockMovement`.
- Cada página y cada acción del panel llama a `exigirAdmin()`; el layout no alcanza para protegerlas.
- Las fechas de formularios se leen con `leerFecha`, en la zona horaria de la tienda (`TIME_ZONE`).
- Prisma está fijado en la versión 7: al crear el proyecto, el CLI `prisma` ya iba en la 8, pero `@prisma/client` seguía en la 7. Actualiza ambos a la vez.
- `cacheComponents` está apagado a propósito: precios, stock y sesión se leen en cada visita.
