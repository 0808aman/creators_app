import { TRPCError } from "@trpc/server";
import { generationRequestSchema } from "../../../validators";
import { protectedProcedure, router } from "../trpc";

export const generationRouter = router({
  create: protectedProcedure
    .input(generationRequestSchema)
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.db.user.findUnique({
        where: { clerkId: ctx.userId },
        select: { id: true },
      });

      if (!user) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User not found." });
      }

      return {
        userId: user.id,
        type: input.type,
        input: input.input,
      };
    }),
});
