import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getBranchOverview } from "@shared/schoolData";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

const branchInput = z.enum(["matoke", "ststephen"]);

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  school: router({
    overview: publicProcedure
      .input(z.object({ branch: branchInput }).optional())
      .query(({ input }) => getBranchOverview(input?.branch ?? "matoke")),
    saveGrade: publicProcedure
      .input(z.object({ student: z.string(), assignment: z.string(), score: z.string() }))
      .mutation(({ input }) => ({ success: true, message: `Grade saved for ${input.student}`, input })),
    postAssignment: publicProcedure
      .input(z.object({ title: z.string(), className: z.string() }))
      .mutation(({ input }) => ({ success: true, message: `${input.title} posted to ${input.className}` })),
    publishTrip: publicProcedure
      .input(z.object({ title: z.string(), date: z.string() }))
      .mutation(({ input }) => ({ success: true, message: `${input.title} is now visible to families` })),
    recordPayment: publicProcedure
      .input(z.object({ learner: z.string(), amount: z.string() }))
      .mutation(({ input }) => ({ success: true, message: `Payment of ${input.amount} recorded for ${input.learner}` })),
  }),
});

export type AppRouter = typeof appRouter;
