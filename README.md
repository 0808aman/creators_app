# creators_app

A TypeScript monorepo (Next.js + Prisma + tRPC) containing a web app and related packages.

This repository is a workspace root containing an `apps/web` Next.js application, shared packages, and a `packages/db` Prisma schema. The project includes utilities and tools such as the `graphify` tool used by some workflows.

See the `docs/` folder for more details about the repository layout and development commands.

Quick start

- Install dependencies:

```bash
npm install
```

- Generate Prisma client:

```bash
npm run prisma:generate
```

- Run database migrations (local development):

```bash
npm run prisma:migrate
```

- Seed the database (if needed):

```bash
npm run prisma:seed
```

- Start the web app in development:

```bash
npm run dev
```

Helpful scripts

- `dev`: runs the Next.js app in `apps/web`.
- `build`: builds the Next.js app.
- `typecheck`: runs `tsc --noEmit`.
- `prisma:*`: Prisma generate, migrate, seed helpers configured to use `packages/db/schema.prisma`.
- `graphify:install` / `graphify:run`: helper scripts to install/run the bundled `graphify` tool.

Repository layout

See `docs/structure.md` for a full breakdown of the top-level folders and their purpose.

Development details

See `docs/development.md` for environment setup, dev commands, and notes about running the app locally.

Contributing

Please open issues or pull requests. Add tests and update documentation for any changes that affect behavior.

License

This repository currently declares the `ISC` license in `package.json`.
