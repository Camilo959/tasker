import { beforeEach, describe, expect, it, vi } from "vitest";

const { prisma } = vi.hoisted(() => ({
  prisma: {
    user: { findUnique: vi.fn(), update: vi.fn() },
    $queryRaw: vi.fn(),
    $transaction: vi.fn(),
  },
}));
vi.mock("../src/config/db.config", () => ({ prisma }));

import { usersService } from "../src/services/users.service";

const activeAdmins = (...ids: number[]) =>
  prisma.$queryRaw.mockResolvedValue(ids.map((id) => ({ id })));

beforeEach(() => {
  vi.resetAllMocks();
  prisma.user.findUnique.mockImplementation(async ({ where }) => ({
    id: where.id,
    email: "ana@example.com",
  }));
  prisma.user.update.mockResolvedValue({});
  prisma.$transaction.mockImplementation((run) => run(prisma));
});

describe("último administrador activo", () => {
  it.each([{ role: "EMPLOYEE" as const }, { isActive: false }])(
    "rechaza %o",
    async (change) => {
      activeAdmins(1);
      await expect(usersService.updateUser(1, change)).rejects.toMatchObject({
        status: 409,
        code: "LAST_ADMIN",
      });
      expect(prisma.user.update).not.toHaveBeenCalled();
    }
  );

  it("permite el cambio si queda otro administrador activo", async () => {
    activeAdmins(1, 3);
    await expect(
      usersService.updateUser(1, { isActive: false })
    ).resolves.toBeDefined();
  });

  it("permite desactivar a otro usuario", async () => {
    activeAdmins(1);
    await expect(
      usersService.updateUser(2, { isActive: false })
    ).resolves.toBeDefined();
  });

  it("permite editar sus demás datos conservando el rol y el estado", async () => {
    activeAdmins(1);
    await expect(
      usersService.updateUser(1, { name: "Ana", role: "ADMIN", isActive: true })
    ).resolves.toBeDefined();
  });
});
