# Agent guide – StockFlow UI

- Use pnpm. Before finishing a change run `pnpm biome:check` and `pnpm build`; run related `pnpm test` / `pnpm test:e2e` specs.
- Follow the existing feature-module pattern in `src/features/<domain>` (api → hooks → components → routes).
- All UI text goes through i18next (`useTranslation`); add keys to `src/middlewares/i18n/locales/en/**`. Do not hard-code display strings.
- Reuse components from `@acme/design-system` and `src/shared` before creating new ones; use Tailwind utility classes, and `data-*` attributes (not CSS classes) for test/JS hooks.
- Keep changes minimal and scoped to the request; do not refactor unrelated code.
- Responsive changes: verify at 390×844, 768×1024 and 1440×1024 (`pnpm exec playwright test tests/e2e/features/responsive`).
- Never commit secrets or real customer data; use the mock data under `tests/`.
