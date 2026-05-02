# Development guide

Prerequisites

- Node.js 18+ (or the version compatible with Next.js 16 specified in `package.json`).
- A PostgreSQL database for local development if you intend to run migrations and the app against a DB.
- Optional: Python and virtualenv for running `graphify` from `tools/graphify`.

Install dependencies

```bash
npm install
```

Prisma

Generate the Prisma client (required before running the app):

```bash
npm run prisma:generate
```

Run migrations locally (creates/migrates your local database):

```bash
npm run prisma:migrate
```

Seed the database (if the repo includes a seed script):

```bash
npm run prisma:seed
```

Run the web app

```bash
npm run dev
```

Build for production

```bash
npm run build
```

Running graphify

The repository contains helper scripts for `graphify`:

```bash
npm run graphify:install
npm run graphify:run
```

`graphify:run` uses a Python virtual environment in `tools/graphify` — you may need to install Python dependencies and activate the venv before running.

Notes and troubleshooting

- If TypeScript typechecking fails, run `npm run typecheck` to see issues.
- Prisma commands target `packages/db/schema.prisma` as configured in `package.json`.
- If you use a different package manager (pnpm, yarn), translate the `npm` commands accordingly.
