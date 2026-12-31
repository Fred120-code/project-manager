import { prisma } from "../configs/db.js";
import { commentSchema, validateBody } from "../utils/validation.js";

//Add comment
export const addComment = async (req, res) => {
  try {
    const { userId } = await req.auth();
    const value = validateBody(commentSchema, req, res);
    if (!value) return;
    const { content, taskId } = value;

    //check if user is projectMember
    const task = await prisma.task.findUnique({
      where: {
        id: taskId,
      },
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const project = await prisma.project.findUnique({
      where: { id: task.projectId },
      include: {
        members: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const member = project.members.find((member) => (member.userId === userId));
    if (!member) {
      return res
        .status(403)
        .json({ message: "You are not member of this project" });
    }

    const comment = await prisma.comment.create({
      data: {
        taskId,
        content,
        userId,
      },
      include: { user: true },
    });

    res.json({ comment });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.code || error.message });
  }
};

//Get comments for task
export const getTaskComments = async (req, res) => {
  try {
    const { userId } = await req.auth();
    const { taskId } = req.params;

    //check if user is a member of the task's workspace
    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        project: {
          workspace: {
            members: { some: { userId } },
          },
        },
      },
      select: { id: true },
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const comments = await prisma.comment.findMany({
      where: {
        taskId,
      },
      include: {
        user: true,
      },
      orderBy: { createdAt: "asc" },
    });

    res.json({ comments });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.code || error.message });
  }
};
