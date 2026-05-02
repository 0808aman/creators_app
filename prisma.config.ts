import 'dotenv/config'
import { defineConfig, env } from 'prisma/config'

export default defineConfig({
  schema: './packages/db/schema.prisma',
  // Provide the datasource URL here because Prisma v7 schemas do not need url = env(...).
  datasource: {
    url: env('DATABASE_URL'),
  },
  migrations: {
    seed: 'ts-node --project tsconfig.prisma-seed.json --transpile-only packages/db/prisma/seed.ts',
  },
})
