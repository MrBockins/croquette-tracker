# 🍴 Croquette Tracker

A mobile-first PWA budget tracker that connects to [Era Context](https://context.era.app) to
display live budget gauges and debt-payoff progress. Hosted at
**https://mrbockins.github.io/croquette-tracker**.

## Stack

- **React 18** + **TypeScript** (strict)
- **Vite** + **vite-plugin-pwa** (auto-updating service worker)
- **React Router v6** (protected routes)
- **Mantine UI v7** + **Mantine Charts** (Recharts)
- **SCSS modules** for custom styling
- **Zustand** for global state (token + color scheme only)
- **TanStack React Query v5** + **Axios** for data fetching/caching
- **Vitest** + **React Testing Library**

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173/croquette-tracker/
```

On first launch you'll be asked for your **Era Context API token**. It's validated against the
API and then stored in `localStorage` under `era_token`. No credentials live in the codebase.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check + production build (+ `404.html` fallback for gh-pages) |
| `npm run preview` | Preview the production build |
| `npm run test` | Run the unit test suite once (`vitest --run`) |
| `npm run test:watch` | Watch-mode tests |
| `npm run test:coverage` | Tests with V8 coverage |
| `npm run typecheck` | Type-check without emitting |
| `npm run lint` | Lint with Oxlint |
| `npm run deploy` | Manual build + publish to `gh-pages` |

## Configuration

Non-sensitive config lives in `src/config/`:

- `budgets.ts` — monthly budget targets + Era Context category keys
- `debts.ts` — debt account groups, interest rates, payoff strategy

Balances are **never** hardcoded — they're fetched live from Era Context.

## Architecture

- `src/api/eraContext.ts` — typed Axios client; injects the bearer token via a request
  interceptor and redirects to `/login` when it's missing or rejected (401/403).
- `src/hooks/` — one React Query hook per data need, each guarded so it won't fetch without a
  token, with stale times tuned per data type (accounts 48h, spending/transactions 5m, cash flow 1h).
- `src/store/useAppStore.ts` — Zustand store for the token + color scheme, mirrored to `localStorage`.
- `src/components/`, `src/pages/` — UI, each page wrapped in an error boundary with empty/loading states.

## Deployment

`.github/workflows/deploy.yml` runs on push to `main`: it type-checks and runs the test suite,
and only on success builds and publishes `dist/` to the `gh-pages` branch via
`peaceiris/actions-gh-pages`.
