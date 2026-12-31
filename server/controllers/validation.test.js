import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../configs/db.js", () => ({
  prisma: {
    project: { findUnique: vi.fn(), update: vi.fn() },
    projectMember: { create: vi.fn() },
    task: { findUnique: vi.fn(), findFirst: vi.fn() },
    comment: { create: vi.fn() },
    user: { findUnique: vi.fn() },
  },
}));

const { prisma } = await import("../configs/db.js");
const { updateProject, addMember } = await import("./projectController.js");
const { addComment } = await import("./commentController.js");

const makeReq = (userId, body, params = {}) => ({
  auth: async () => ({ userId }),
  body,
  params,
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

describe("updateProject validation", () => {
  const project = {
    id: "p1",
    team_lead: "lead",
    workspace: { members: [{ userId: "lead", role: "MEMBER" }] },
  };

  it("updates only the fields that were sent and ignores the rest", async () => {
    prisma.project.findUnique.mockResolvedValue(project);
    prisma.project.update.mockResolvedValue({ id: "p1" });
    const res = makeRes();

    // the client sends the whole project, tasks and members included
    await updateProject(
      makeReq("lead", {
        id: "p1",
        name: "Nouveau nom",
        progress: "40",
        tasks: [{ id: "t1" }],
        members: [],
        workspaceId: "ws1",
      }),
      res,
    );

    expect(prisma.project.update).toHaveBeenCalledWith({
      where: { id: "p1" },
      data: { name: "Nouveau nom", progress: 40 },
    });
  });

  it("rejects an invalid status with 400", async () => {
    const res = makeRes();
    await updateProject(makeReq("lead", { id: "p1", status: "DONE" }), res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(prisma.project.findUnique).not.toHaveBeenCalled();
  });

  it("rejects a progress above 100 with 400", async () => {
    const res = makeRes();
    await updateProject(makeReq("lead", { id: "p1", progress: 120 }), res);
    expect(res.status).toHaveBeenCalledWith(400);
  });
});

describe("project addMember", () => {
  const project = {
    id: "p1",
    team_lead: "lead",
    members: [],
    workspace: { members: [{ userId: "lead" }, { userId: "colleague" }] },
  };

  it("adds a member of the project's workspace", async () => {
    prisma.project.findUnique.mockResolvedValue(project);
    prisma.user.findUnique.mockResolvedValue({ id: "colleague" });
    const res = makeRes();

    await addMember(
      makeReq("lead", { email: "Colleague@Example.com" }, { projectId: "p1" }),
      res,
    );

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: "colleague@example.com" },
    });
    expect(prisma.projectMember.create).toHaveBeenCalledWith({
      data: { userId: "colleague", projectId: "p1" },
    });
  });

  it("refuses a user from outside the workspace", async () => {
    prisma.project.findUnique.mockResolvedValue(project);
    prisma.user.findUnique.mockResolvedValue({ id: "stranger" });
    const res = makeRes();

    await addMember(
      makeReq("lead", { email: "stranger@example.com" }, { projectId: "p1" }),
      res,
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(prisma.projectMember.create).not.toHaveBeenCalled();
  });

  it("rejects an invalid e-mail with 400", async () => {
    const res = makeRes();
    await addMember(makeReq("lead", { email: "pas-un-email" }, { projectId: "p1" }), res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(prisma.project.findUnique).not.toHaveBeenCalled();
  });
});

describe("addComment validation", () => {
  it("rejects an empty comment with 400", async () => {
    const res = makeRes();
    await addComment(makeReq("u1", { taskId: "t1", content: "   " }), res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(prisma.task.findUnique).not.toHaveBeenCalled();
  });

  it("rejects a comment without taskId with 400", async () => {
    const res = makeRes();
    await addComment(makeReq("u1", { content: "Bonjour" }), res);
    expect(res.status).toHaveBeenCalledWith(400);
  });
});
