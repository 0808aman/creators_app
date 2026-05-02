import { publicProcedure, router } from "../trpc";

export const billingRouter = router({
  plans: publicProcedure.query(({ ctx }) => {
    return ctx.db.planConfig.findMany({
      where: { isActive: true },
      orderBy: { priceInrMonthly: "asc" },
    });
  }),
});
