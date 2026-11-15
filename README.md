# StockFlow UI

Customer-facing web UI for the StockFlow fulfillment / warehouse management service
(arrivals, orders, shipments, inventory, items, billing, shop integrations).

## Tech stack
- React 19 + TypeScript, Vite
- TanStack Router / Query / Table
- Tailwind CSS + `@acme/design-system` (vendored in `vendor/acme-design-system`)
- i18next (English only, `src/middlewares/i18n/locales/en`)
- Vitest (unit) and Playwright (E2E), Biome (lint/format)

## Commands
| Task | Command |
|---|---|
| Install | `pnpm install` |
| Dev server | `pnpm dev` (http://localhost:5173) |
| Type-check + build | `pnpm build` |
| Lint / format check | `pnpm biome:check` (`pnpm biome:fix` to auto-fix) |
| Unit tests | `pnpm test` |
| E2E tests | `pnpm test:e2e` |

## Layout
- `src/features/<domain>/` – feature modules (`api.ts`, `hooks.ts`, `components/`, `routes/`, `dto`)
- `src/shared/` – layout, shared components, constants, settings
- `src/middlewares/` – i18n, API client, auth
- `src/routeTree.ts` – route definitions
- `tests/features` – Vitest, `tests/e2e` – Playwright

Copy `.env.example` to `.env` and point it at a local StockFlow API.
