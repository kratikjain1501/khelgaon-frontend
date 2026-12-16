# Khelgaon Frontend

Public site + member portal + admin dashboard. Monorepo overview: [../README.md](../README.md).

Built with Vite, React 19, TypeScript, TanStack Router/Query, Zustand, Tailwind CSS, and shadcn/ui.

## Stack

- **Vite 6** + **React 19** + **TypeScript 5**
- **TanStack Router** — type-safe routing with auth guards
- **TanStack Query** — server state / API caching
- **Zustand** — client auth state
- **React Hook Form + Zod** — form validation
- **Tailwind CSS v4** + **shadcn/ui**
- **Vitest** + **Playwright** — unit and e2e tests
- **OpenAPI codegen** — `@hey-api/openapi-ts` from NestJS Swagger

## Prerequisites

- Node.js 22 LTS (see `.nvmrc`)
- Backend running at `http://localhost:3000`

## Setup

```bash
cp .env.example .env
npm install
npm run dev
```

App runs at [http://localhost:5173](http://localhost:5173).

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | ESLint |
| `npm run test` | Vitest unit tests |
| `npm run test:e2e` | Playwright e2e tests |
| `npm run api:generate` | Regenerate API client from Swagger |

## Local development

```bash
# Terminal 1 — backend
cd ../khelgaon-backend
docker compose up -d
npm run start:dev

# Terminal 2 — frontend
cd ../khelgaon-frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000/api
- Swagger: http://localhost:3000/api/docs

## Routes

| Path | Access | Description |
|---|---|---|
| `/login` | Public | Sign-in page (skeleton auth until backend JWT) |
| `/dashboard` | Protected | Main dashboard with backend health check |
| `/profile` | Protected | User profile placeholder |

## API integration

Set `VITE_API_URL` in `.env` (default: `http://localhost:3000/api`).

Regenerate typed client after backend API changes:

```bash
npm run api:generate
```

Requires backend running with Swagger at `/api/docs-json`.

## Project structure

```
src/
├── app/           # Router + providers
├── components/    # Shared UI + layout
├── features/      # Feature modules (auth, dashboard, users)
├── lib/           # API client, query client, utils
├── stores/        # Zustand stores
└── styles/        # Global CSS (Tailwind v4)
```
