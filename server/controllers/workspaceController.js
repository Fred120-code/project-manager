import { prisma } from "../configs/db.js";
import { addWorkspaceMemberSchema, validateBody } from "../utils/validation.js";

// User fields the client displays
const userSummary = { id: true, name: true, email: true, image: true };

//Get all workspace for user
export const getUserWorkspace = async (req, res) => {
  try {
    const auth = await req.auth();
    const { userId } = auth || {};

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const workspaces = await prisma.workspace.findMany({
      where: {
        members: {
          some: {
            userId: userId,
          },
        },
      },
      include: {
        members: {
          include: { user: { select: userSummary } },
        },
        projects: {
          include: {
            // Comments are not included: the task page loads them with
            // GET /api/comments/:taskId
            tasks: {
              include: { assignee: { select: userSummary } },
            },
            members: {
              include: { user: { select: userSummary } },
            },
          },
        },
        owner: { select: userSummary },
      },
    });

    return res.json({ workspaces });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.code || error.message });
  }
};

//Add memberto workspace
export const addMember = async (req, res) => {
  try {
    const { userId } = await req.auth();
    const body = validateBody(addWorkspaceMemberSchema, req, res);
    if (!body) return;
    const { email, role, workspaceId, message } = body;

    //Check if user exists
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    //fetch workspace
    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { members: true },
    });

    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found" });
    }

    //Check creator has admin role
    if (
      !workspace.members.find(
        (member) => member.userId === userId && member.role === "ADMIN",
      )
    ) {
      return res
        .status(403)
        .json({ message: "You do not have admin privileges" });
    }

    //Check if user is already a member
    const existingMember = workspace.members.find(
      (member) => member.userId === user.id,
    );
    if (existingMember) {
      return res.status(400).json({ message: "User is already a member" });
    }

    const member = await prisma.workspaceMember.create({
      data: {
        userId: user.id,
        workspaceId,
        role,
        message,
      },
    });

    res.status(200).json({ member, message: "Member added successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.code || error.message });
  }
};
