import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getBranchOverview } from "@shared/schoolData";
import { publishImperialSignal } from "./firebaseConnector";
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
      .input(z.object({ student: z.string(), assignment: z.string(), score: z.string(), branch: branchInput.default("matoke") }))
      .mutation(async ({ input }) => {
        const score = Number(input.score);
        const branch = input.assignment.toLowerCase().includes("st. stephen") ? "ststephen" : input.branch;
        await publishImperialSignal({
          branch,
          eventType: Number.isFinite(score) && score < 60 ? "grade.below" : "portal.action",
          entityType: "grade",
          entityRef: `${input.student}:${input.assignment}`,
          payload: { summary: `Grade saved for ${input.student}`, assignment: input.assignment, score: input.score },
        });
        return { success: true, message: `Grade saved for ${input.student}`, input };
      }),
    postAssignment: publicProcedure
      .input(z.object({ title: z.string(), className: z.string(), branch: branchInput.default("matoke") }))
      .mutation(async ({ input }) => {
        await publishImperialSignal({
          branch: input.branch,
          eventType: "portal.notice",
          entityType: "assignment",
          entityRef: input.title,
          payload: { summary: `${input.title} posted to ${input.className}`, title: input.title, className: input.className },
        });
        return { success: true, message: `${input.title} posted to ${input.className}` };
      }),
    publishTrip: publicProcedure
      .input(z.object({ title: z.string(), date: z.string(), branch: branchInput.default("matoke") }))
      .mutation(async ({ input }) => {
        await publishImperialSignal({
          branch: input.branch,
          eventType: "portal.notice",
          entityType: "trip",
          entityRef: input.title,
          payload: { summary: `${input.title} is now visible to families`, title: input.title, date: input.date },
        });
        return { success: true, message: `${input.title} is now visible to families` };
      }),
    recordPayment: publicProcedure
      .input(z.object({ learner: z.string(), amount: z.string(), branch: branchInput.default("matoke") }))
      .mutation(async ({ input }) => {
        await publishImperialSignal({
          branch: input.branch,
          eventType: "portal.action",
          entityType: "payment",
          entityRef: input.learner,
          payload: { summary: `Payment of ${input.amount} recorded for ${input.learner}`, amount: input.amount },
        });
        return { success: true, message: `Payment of ${input.amount} recorded for ${input.learner}` };
      }),
  }),
});

export type AppRouter = typeof appRouter;
