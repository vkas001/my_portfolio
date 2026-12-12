# my_portfolio — Workspace Guide

Monorepo for a personal-portfolio desktop-OS web app (ported shell patterns from
`D:\projects\ibiz_v2`, simplified to single-user, no tenancy/auth):

```
my_portfolio/
  backend/    Laravel 13 API (PHP 8.3+, SQLite/MySQL, PHPUnit) — profile, skills,
              projects, experience, contact, theme settings
  frontend/   React 19 + Vite 6 + Tailwind CSS v4 desktop-OS shell (portfolio OS)
  shared/     Shared TypeScript types (`@shared/types`) consumed by the frontend
```

Each sub-project has its own `AGENTS.md` with local commands and conventions.
**When working inside a sub-project, read its `AGENTS.md` first and follow it.**
This root file covers cross-cutting structure and rules.

---

## Code search — use the MCP FIRST

The workspace is indexed in the **codebase-memory MCP**. Before reaching for
`grep`/`glob`/manual file reads, search the knowledge graph:

- **`codebase-memory_search_graph`** (project: `D-projects-my_portfolio`) —
  natural-language + semantic search over functions, classes, routes, variables.
  Use this to *find* code by intent.
- **`codebase-memory_get_code_snippet`** — read a specific function/class by its
  qualified name (look it up via `search_graph` first).
- **`codebase-memory_trace_path`** — trace callers/callees, data flow.
- **`codebase-memory_get_architecture`** — architecture overview, hotspots, clusters.
- **`codebase-memory_query_graph`** — complex Cypher queries.

Rules:

- **Prefer MCP search over `grep`/`glob`** for locating code, understanding call
  graphs, and impact analysis.
- Re-index with `codebase-memory_index_repository` on `D:\projects\my_portfolio`
  when you've made many changes and the graph feels stale.
- Fall back to `grep`/`glob`/`read` only for raw text spanning many files, or
  exact string matches the MCP lacks (configs, seeders, CSS values).

---

## Layout & entry points

| Area | Entry point |
|---|---|
| Backend | `backend/AGENTS.md` — Laravel/PHP conventions, artisan, Pint, PHPUnit |
| Frontend | `frontend/AGENTS.md` — React/Vite/Tailwind conventions, app registry, OS shell |
| Shared types | `shared/src/types.ts` — `@shared/types` barrel (single source of truth) |

## Commands

- Frontend: `cd frontend` then `npm run dev` (port 3000), `npm run build`
  (`tsc --noEmit` + `vite build`), `npm run typecheck`, `npm run lint`
- Backend: `cd backend` then `php artisan serve --port=8000`, `php artisan test`,
  `vendor\bin\pint.bat <file>` (Windows) to format changed PHP files
- Root: `npm run dev` (concurrently: frontend + backend; `dev:backend` is the
  Laravel server), `npm run build` (frontend only), `npm run typecheck`
  (all workspaces), `npm run lint` (frontend — the only workspace with ESLint)

## API envelope

Every backend API response is wrapped as `{ ok: true, data }` /
`{ ok: false, error }` (see `backend/routes/api.php` header comment). The
frontend `http` client (`frontend/src/lib/api/httpClient.ts`) unwraps it —
keep the envelope on any new endpoint.

## Skills

Stack-relevant agent skills live in `.agents/skills/` (copied from ibiz_v2):

- Backend: `laravel-patterns`, `laravel-security`, `laravel-tdd`
- Frontend: `frontend-design`, `theme-factory`
- API/types: `openapi-spec-generation`, `openapi-to-typescript`
- Testing/build: `webapp-testing`, `web-artifacts-builder`
- Workflow: `mcp-builder`, `skill-creator`, `document-project`, `doc-coauthoring`
- Collaboration (local): `interaction-contract` — behavior-complete UI
  contract, decision protocol, realistic-input verification. Load it on any
  user-facing UI/interaction task, even trivial-sounding ones.

Activate the matching skill when working in its domain. Pinned versions in
`skills-lock.json`. Heavy/irrelevant packs from the ibiz_v2 library
(canvas-design, office-doc formats, gsap, mobile) were deliberately NOT copied —
ask before pulling in more.

## Cross-project rules

- **Shared types first:** API shapes live in `shared/src/types.ts`. When a
  backend response shape changes, update the shared type in the same change.
- **No secrets:** never commit `.env`, keys, or tokens (see `.gitignore`).
- **No new dependencies** (npm or composer) without asking.
- **Respect per-project conventions:** backend follows its own AGENTS.md (Pint,
  PHPUnit, `artisan make:*`); frontend follows its own (`@/` imports, theme
  tokens, app registry — never a standalone page for OS features).
- **Single-user scope:** there is no tenancy and no roles beyond one admin
  flag (`users.is_admin`). Do not introduce multi-user scoping (e.g.
  per-user theme rows) — theme settings are one global row
  (`theme_settings`) that only the signed-in admin can write; guests keep a
  local-only theme. Contact is throttled and logged. Auth is hand-rolled
  bearer tokens (`auth_tokens`, `auth.token` middleware) — no Sanctum.
- **Docs are not code:** only create documentation files when explicitly asked.
- **Be concise** in explanations — focus on what matters.
---

## Deployment safety (production)

This project is deployed to a live server. **No current data may be lost by a
deploy or migration.** Follow these rules every time:

- **Never overwrite production data stores.** Exclude from any file sync:
  `.env`, `vendor/`, `node_modules/`, `storage/`, `database/*.sqlite`,
  `bootstrap/cache/`, `public/storage`. Never `--delete` those paths. If a
  backend sync drops the `public/storage` symlink, recreate it immediately with
  `php artisan storage:link` and verify a known `/storage/...` URL returns 200.
- **Frontend builds must use the production API origin:**
  `VITE_API_URL=https://api.limbubikash.com.np/api` (not `/api`).
- **Back up before touching prod.** Dump the MySQL database and snapshot
  `storage/` before a deploy or migration.
- **Migrations:** additive-only, idempotent guards, test on SQLite `:memory:`,
  back up DB, enable maintenance mode, run `php artisan migrate`, then disable
  maintenance mode. Never `migrate:fresh`/`migrate:rollback` in production.
- **After deploy:** run `php artisan optimize:clear`, verify `/api/health` or a
  key endpoint, and smoke-test the live site in a desktop-width browser.

Deployment targets and credentials live in the task context; do not commit them.
