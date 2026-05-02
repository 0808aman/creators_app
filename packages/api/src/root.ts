import { billingRouter } from "./routers/billing";
import { generationRouter } from "./routers/generation";
import { usageRouter } from "./routers/usage";
import { userRouter } from "./routers/user";
import { router } from "./trpc";

export const appRouter = router({
  billing: billingRouter,
  generation: generationRouter,
  usage: usageRouter,
  user: userRouter,
});

export type AppRouter = typeof appRouter;
