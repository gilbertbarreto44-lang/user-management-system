import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  users: router({
    list: publicProcedure.query(async () => {
      const { getAllRegisteredUsers } = await import("./db");
      return getAllRegisteredUsers();
    }),
    create: publicProcedure
      .input(
        z.object({
          name: z.string().min(1, "Nome é obrigatório").max(255),
          email: z.string().email("Email inválido"),
        })
      )
      .mutation(async ({ input }) => {
        const { createRegisteredUser, getRegisteredUserByEmail } = await import("./db");
        
        // Verificar se email já existe
        const existingUser = await getRegisteredUserByEmail(input.email);
        if (existingUser) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Este email já está cadastrado",
          });
        }

        return createRegisteredUser({
          name: input.name,
          email: input.email,
        });
      }),
  }),
});

export type AppRouter = typeof appRouter;
