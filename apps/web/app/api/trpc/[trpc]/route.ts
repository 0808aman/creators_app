import { auth } from "@clerk/nextjs/server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "../../../../../../packages/api";
import { prisma } from "@/lib/prisma";

const handler = (req: Request) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: async () => {
      const session = await auth().catch(() => null);

      return {
        db: prisma,
        userId: session?.userId ?? null,
      };
    },
  });

export { handler as GET, handler as POST };
