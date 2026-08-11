# Squad Dynamics

An org-directory SPA for a engineering tribe, squads, leadership chains, engineer analytics and an admin console. Built as a Webpack 5 micro-frontend: `App.tsx` takes a `standalone` prop and runs either on its own (BrowserRouter) or embedded in a host shell (MemoryRouter).

LINK: https://squad-dynamics.vercel.app/dashboard

All data is client-side. `fakeDb.ts` seeds a deterministic org, 1 tribe, 20 squads across 4 chapters, 4 DLs, 8 LSEs, 20 TLs, 20 POs and ~100 engineers, so there is no API to stand up.

## Stack

React 18 · TypeScript · Redux Toolkit · React Router 6 · Tailwind (dark mode) · Webpack 5 (Module Federation)

## Running it

```bash
npm install
npm start        # http://localhost:3000
```

`npm run build` for a production bundle, `npm run typecheck` for types.

### Logging in

Use the quick-login buttons on the login screen, or:


|Role |username/password |
|---|---|
| Admin | `admin@intelligenthub.com` / `admin123` |
| Everyone else | `firstnamelastinitial@enbd.com` / `password123` |

Login accepts either the email or the username. The Admin section is only reachable by the admin.

## What's in it

- **Dashboard** — animated stat cards, squad table, leadership counts
- **Squads** — search and onsite/offshore filter, drilling into leadership, members, delivery metrics and engineer analytics
- **People** — collapsible DL → LSE tree, role tabs, searchable directory
- **Search** — Fuse.js across people and squads, with the hierarchy chain for each hit (also powers the header autocomplete)
- **Admin** — create people and squads, bulk import from CSV/XLSX, change roles

## Layout

```
src/
  components/   ui primitives (cva), layout shell, admin panels
  data/         fakeDb singleton + seed
  hooks/        useCountUp, useTheme
  lib/          cn, globalSearch, technology maps
  pages/        one file per route
  store/        Redux — authSlice, orgSlice (memoised selectors)
  types/        domain model
```

The org data stays in the `fakeDb` singleton rather than the Redux tree — it's read-only reference data. Redux owns auth plus a revision counter that admin mutations bump to invalidate the memoised selectors.
