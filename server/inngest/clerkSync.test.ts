import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../configs/db.js", () => ({
  prisma: {
    user: { upsert: vi.fn(), deleteMany: vi.fn() },
    workspace: { upsert: vi.fn(), deleteMany: vi.fn() },
    workspaceMember: { upsert: vi.fn() },
  },
}));

const { prisma } = (await import("../configs/db.js")) as any;
const sync = await import("./clerkSync.js");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Clerk sync", () => {
  it("upserts a user, so a repeated event does not fail", async () => {
    const data = {
      id: "user_1",
      first_name: "Alex",
      last_name: "Martin",
      image_url: "https://img",
      email_addresses: [{ email_address: "alex@example.com" }],
    };

    await sync.upsertUser(data);
    await sync.upsertUser(data);

    expect(prisma.user.upsert).toHaveBeenCalledTimes(2);
    expect(prisma.user.upsert).toHaveBeenCalledWith({
      where: { id: "user_1" },
      create: { id: "user_1", email: "alex@example.com", name: "Alex Martin", image: "https://img" },
      update: { email: "alex@example.com", name: "Alex Martin", image: "https://img" },
    });
  });

  it("uses the e-mail as name when Clerk has no first or last name", async () => {
    await sync.upsertUser({
      id: "user_2",
      first_name: null,
      last_name: null,
      email_addresses: [{ email_address: "sam@example.com" }],
    });

    const call = prisma.user.upsert.mock.calls[0][0];
    expect(call.create.name).toBe("sam@example.com");
    expect(call.create.image).toBe("");
  });

  it("deletes with deleteMany, so an already deleted user is not an error", async () => {
    prisma.user.deleteMany.mockResolvedValue({ count: 0 });
    await expect(sync.deleteUser({ id: "gone" })).resolves.toBeUndefined();
    expect(prisma.user.deleteMany).toHaveBeenCalledWith({ where: { id: "gone" } });
  });

  it("creates a workspace and its creator as admin, both idempotently", async () => {
    await sync.createWorkspace({
      id: "org_1",
      name: "Équipe Produit",
      slug: "equipe-produit",
      created_by: "user_1",
      image_url: "https://logo",
    });

    expect(prisma.workspace.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "org_1" } }),
    );
    expect(prisma.workspaceMember.upsert).toHaveBeenCalledWith({
      where: { userId_workspaceId: { userId: "user_1", workspaceId: "org_1" } },
      create: { userId: "user_1", workspaceId: "org_1", role: "ADMIN" },
      update: { role: "ADMIN" },
    });
  });

  it("maps the Clerk role of an accepted invitation", async () => {
    await sync.addInvitedMember({
      user_id: "user_3",
      organization_id: "org_1",
      role_name: "org:admin",
    });
    await sync.addInvitedMember({ user_id: "user_4", organization_id: "org_1" });

    expect(prisma.workspaceMember.upsert.mock.calls[0][0].create.role).toBe("ADMIN");
    expect(prisma.workspaceMember.upsert.mock.calls[1][0].create.role).toBe("MEMBER");
  });

  it("deletes a workspace with deleteMany", async () => {
    await sync.deleteWorkspace({ id: "org_1" });
    expect(prisma.workspace.deleteMany).toHaveBeenCalledWith({ where: { id: "org_1" } });
  });
});
