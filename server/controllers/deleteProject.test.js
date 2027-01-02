import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../configs/db.js", () => ({
  prisma: {
    project: { findUnique: vi.fn(), delete: vi.fn() },
  },
}));

const { prisma } = await import("../configs/db.js");
const { deleteProject } = await import("./projectController.js");

const makeReq = (userId, projectId = "p1") => ({
  auth: async () => ({ userId }),
  params: { projectId },
});

const makeRes = () => {
  const res = {};
  res.status = vi.fn(() => res);
  res.json = vi.fn(() => res);
  return res;
};

const project = {
  id: "p1",
  team_lead: "lead",
  workspace: {
    members: [
      { userId: "admin", role: "ADMIN" },
      { userId: "lead", role: "MEMBER" },
      { userId: "member", role: "MEMBER" },
    ],
  },
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("deleteProject", () => {
  it.each(["admin", "lead"])("lets %s delete the project", async (userId) => {
    prisma.project.findUnique.mockResolvedValue(project);
    const res = makeRes();

    await deleteProject(makeReq(userId), res);

    expect(prisma.project.delete).toHaveBeenCalledWith({ where: { id: "p1" } });
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ projectId: "p1" }),
    );
    expect(res.status).not.toHaveBeenCalled();
  });

  it("refuses a plain member of the workspace with 403", async () => {
    prisma.project.findUnique.mockResolvedValue(project);
    const res = makeRes();

    await deleteProject(makeReq("member"), res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(prisma.project.delete).not.toHaveBeenCalled();
  });

  it("answers 404 to someone outside the workspace", async () => {
    prisma.project.findUnique.mockResolvedValue(project);
    const res = makeRes();

    await deleteProject(makeReq("stranger"), res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(prisma.project.delete).not.toHaveBeenCalled();
  });

  it("answers 404 when the project does not exist", async () => {
    prisma.project.findUnique.mockResolvedValue(null);
    const res = makeRes();

    await deleteProject(makeReq("admin", "nope"), res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(prisma.project.delete).not.toHaveBeenCalled();
  });
});
