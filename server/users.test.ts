import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { getDb } from "./db";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("users router", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;
  let testEmail: string;

  beforeAll(() => {
    const ctx = createPublicContext();
    caller = appRouter.createCaller(ctx);
    testEmail = `test-${Date.now()}@example.com`;
  });

  describe("users.create", () => {
    it("deve criar um usuário com nome e email válidos", async () => {
      const result = await caller.users.create({
        name: "João Silva",
        email: testEmail,
      });

      expect(result).toBeDefined();
    });

    it("deve rejeitar nome vazio", async () => {
      try {
        await caller.users.create({
          name: "",
          email: "test@example.com",
        });
        expect.fail("Deveria ter lançado erro");
      } catch (error: any) {
        expect(error.message).toContain("obrigatório");
      }
    });

    it("deve rejeitar email inválido", async () => {
      try {
        await caller.users.create({
          name: "Test User",
          email: "invalid-email",
        });
        expect.fail("Deveria ter lançado erro");
      } catch (error: any) {
        expect(error.message).toContain("Email");
      }
    });

    it("deve rejeitar email duplicado", async () => {
      const duplicateEmail = `duplicate-${Date.now()}@example.com`;

      // Criar primeiro usuário
      await caller.users.create({
        name: "First User",
        email: duplicateEmail,
      });

      // Tentar criar com mesmo email
      try {
        await caller.users.create({
          name: "Second User",
          email: duplicateEmail,
        });
        expect.fail("Deveria ter lançado erro de conflito");
      } catch (error: any) {
        expect(error.code).toBe("CONFLICT");
        expect(error.message).toContain("já está cadastrado");
      }
    });

    it("deve rejeitar nome com mais de 255 caracteres", async () => {
      const longName = "a".repeat(256);

      try {
        await caller.users.create({
          name: longName,
          email: "test@example.com",
        });
        expect.fail("Deveria ter lançado erro");
      } catch (error: any) {
        expect(error.message).toContain("255");
      }
    });
  });

  describe("users.list", () => {
    it("deve retornar lista de usuários", async () => {
      const result = await caller.users.list();

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it("deve retornar usuários com campos corretos", async () => {
      const result = await caller.users.list();

      if (result.length > 0) {
        const user = result[0];
        expect(user).toHaveProperty("id");
        expect(user).toHaveProperty("name");
        expect(user).toHaveProperty("email");
        expect(user).toHaveProperty("createdAt");
      }
    });
  });
});
