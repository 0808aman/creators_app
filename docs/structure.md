# Repository structure

Top-level folders and important files:

- `apps/web` — The Next.js application (app router). Entrypoint for the web UI.
- `packages/api` — Server-side helpers / API surface (tRPC routers, server utilities).
- `packages/db` — Prisma schema and DB-related code. `schema.prisma` lives here.
- `packages/*` — Shared packages used across the monorepo (utilities, validators, db helpers).
- `graphify/` and `tools/graphify` — Third-party tool and integration used by project workflows.
- `scripts/` — Convenience scripts such as `install-graphify.sh` used to set up tooling.
- `schema.prisma` / `prisma.config.ts` — Prisma configuration files (root and packages/db).
- `next.config.ts` / `tsconfig.json` — Top-level TypeScript and Next configuration.

Notes

- This repository uses a monorepo layout: apps + packages under the workspace root.
- Prisma is configured to use `packages/db/schema.prisma` according to `package.json`.
