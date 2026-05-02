import { protectedProcedure, router } from "../trpc";

export const usageRouter = router({
  current: protectedProcedure.query(({ ctx }) => {
    const now = new Date();
    const periodMonth = `${now.getUTCFullYear()}-${String(
      now.getUTCMonth() + 1,
    ).padStart(2, "0")}`;

    return ctx.db.usageSummary.findFirst({
      where: {
        periodMonth,
        user: { clerkId: ctx.userId },
      },
    });
  }),
});
