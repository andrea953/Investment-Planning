# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Apps

### Best/Worst Returns (`artifacts/best-worst-returns`)

A "periodic table" infographic of annual broad-market index returns, ranked best to worst per year. Auto-updates each year by fetching live data from Yahoo Finance via the `yahoo-finance2` library on the server.

- Backend route: `artifacts/api-server/src/routes/returns.ts` — fetches monthly historical prices for a fixed list of asset classes (S&P 500, S&P/TSX, MSCI EAFE, MSCI EM, US Agg Bonds, Canadian Bonds, Cash) and computes year-over-year total returns. Cached in-memory for 12 hours.
- Frontend: `artifacts/best-worst-returns/src/pages/Home.tsx`. Brand styling and disclaimer match the original Modern Cents PDF.
