import { protectedProcedure, router } from "../trpc";

export const userRouter = router({
  me: protectedProcedure.query(({ ctx }) => {
    return ctx.db.user.findUnique({
      where: { clerkId: ctx.userId },
      select: {
        id: true,
        email: true,
        name: true,
        imageUrl: true,
        planTier: true,
        onboarded: true,
        sport: true,
      },
    });
  }),
});
