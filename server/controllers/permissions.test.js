import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../configs/db.js", () => ({
  prisma: {
    project: { findUnique: vi.fn(), update: vi.fn() },
    user: { findUnique: vi.fn() },
    workspace: { findUnique: vi.fn() },
    workspaceMember: { create: vi.fn() },
  },
}));

const { prisma } = await import("../configs/db.js");
const { updateProject } = await import("./projectController.js");
const { addMember } = await import("./workspaceController.js");

const makeReq = (userId, body) => ({
  auth: async () => ({ userId }),
  body,
});

const makeRes = () => {
  const res = {};
  res.status = vi.fn(() => res);
  res.json = vi.fn(() => res);
  return res;
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("updateProject", () => {
  const project = {
    id: "p1",
    team_lead: "lead",
    workspaceId: "wsB",
    workspace: {
      id: "wsB",
      members: [
        { userId: "adminB", role: "ADMIN" },
        { userId: "lead", role: "MEMBER" },
        { userId: "member", role: "MEMBER" },
      ],
    },
  };

  it("refuses an admin of another workspace, whatever workspaceId is sent", async () => {
    prisma.project.findUnique.mockResolvedValue(project);
    const res = makeRes();

    await updateProject(
      makeReq("adminA", { id: "p1", workspaceId: "wsA", name: "Hacked" }),
      res,
    );

    expect(res.status).toHaveBeenCalledWith(403);
    expect(prisma.project.update).not.toHaveBeenCalled();
  });

  it("refuses a plain member of the project's workspace", async () => {
    prisma.project.findUnique.mockResolvedValue(project);
    const res = makeRes();

    await updateProject(makeReq("member", { id: "p1", name: "x" }), res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(prisma.project.update).not.toHaveBeenCalled();
  });

  it.each(["adminB", "lead"])("lets %s update the project", async (userId) => {
    prisma.project.findUnique.mockResolvedValue(project);
    prisma.project.update.mockResolvedValue({ id: "p1", name: "New" });
    const res = makeRes();

    await updateProject(makeReq(userId, { id: "p1", name: "New" }), res);

    expect(prisma.project.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "p1" } }),
    );
    expect(res.status).not.toHaveBeenCalled();
  });

  it("returns 404 when the project does not exist", async () => {
    prisma.project.findUnique.mockResolvedValue(null);
    const res = makeRes();

    await updateProject(makeReq("adminB", { id: "nope" }), res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("returns 400 without a project id", async () => {
    const res = makeRes();

    await updateProject(makeReq("adminB", {}), res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(prisma.project.findUnique).not.toHaveBeenCalled();
  });
});

describe("workspace addMember", () => {
  const workspace = {
    id: "ws1",
    members: [
      { userId: "admin", role: "ADMIN" },
      { userId: "existing", role: "MEMBER" },
    ],
  };
  const body = (email) => ({ email, role: "MEMBER", workspaceId: "ws1" });

  it("adds a user who is not yet a member", async () => {
    prisma.user.findUnique.mockResolvedValue({ id: "newUser" });
    prisma.workspace.findUnique.mockResolvedValue(workspace);
    prisma.workspaceMember.create.mockResolvedValue({ id: "m1" });
    const res = makeRes();

    await addMember(makeReq("admin", body("new@example.com")), res);

    expect(prisma.workspaceMember.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ userId: "newUser", workspaceId: "ws1" }),
    });
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it("refuses a user who is already a member", async () => {
    prisma.user.findUnique.mockResolvedValue({ id: "existing" });
    prisma.workspace.findUnique.mockResolvedValue(workspace);
    const res = makeRes();

    await addMember(makeReq("admin", body("existing@example.com")), res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(prisma.workspaceMember.create).not.toHaveBeenCalled();
  });

  it("refuses a caller who is not admin with 403", async () => {
    prisma.user.findUnique.mockResolvedValue({ id: "newUser" });
    prisma.workspace.findUnique.mockResolvedValue(workspace);
    const res = makeRes();

    await addMember(makeReq("existing", body("new@example.com")), res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(prisma.workspaceMember.create).not.toHaveBeenCalled();
  });
});
