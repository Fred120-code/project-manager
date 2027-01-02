import { prisma } from "../configs/db.js";
import {
  addProjectMemberSchema,
  projectSchema,
  updateProjectSchema,
  validateBody,
} from "../utils/validation.js";

//Created project
export const createProject = async (req, res) => {
  try {
    const { userId } = await req.auth();
    const { error, value } = projectSchema.validate(req.body);

    if (error) {
      res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
      return;
    }

    const {
      workspaceId,
      description,
      name,
      status,
      start_date,
      end_date,
      team_members,
      team_lead,
      progress,
      priority,
    } = value;

    //check if user has admin role for workspace
    const workspace = await prisma.workspace.findUnique({
      where: {
        id: workspaceId,
      },
      include: {
        members: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found" });
    }

    if (
      !workspace.members.some(
        (member) => member.userId === userId && member.role === "ADMIN",
      )
    ) {
      return res.status(403).json({
        message:
          "You don't have permission to create projects in this workspace ",
      });
    }

    //Get team lead using email
    const teamLead = await prisma.user.findUnique({
      where: { email: team_lead },
      select: {
        id: true,
      },
    });

    const project = await prisma.project.create({
      data: {
        workspaceId,
        name,
        description,
        priority,
        status,
        start_date: start_date ? new Date(start_date) : null,
        end_date: end_date ? new Date(end_date) : null,
        team_lead: teamLead?.id,
        progress,
      },
    });

    //Add members to project if they are in the workspace
    if (team_members?.length > 0) {
      const membersToAdd = [];
      workspace.members.forEach((member) => {
        if (team_members.includes(member.user.email)) {
          membersToAdd.push(member.user.id);
        }
      });

      await prisma.projectMember.createMany({
        data: membersToAdd.map((memberId) => ({
          projectId: project.id,
          userId: memberId,
        })),
      });
    }

    const projectWithMembers = await prisma.project.findUnique({
      where: { id: project.id },
      include: {
        members: {
          include: {
            user: true,
          },
        },
        tasks: {
          include: {
            assignee: true,
            comments: {
              include: {
                user: true,
              },
            },
          },
        },
        owner: true,
      },
    });

    res.json({
      project: projectWithMembers,
      message: "Project created succesfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.code || error.message });
  }
};

//Update project
export const updateProject = async (req, res) => {
  try {
    const { userId } = await req.auth();
    const value = validateBody(updateProjectSchema, req, res);
    if (!value) return;
    // Only the fields that were sent are updated
    const { id, ...changes } = value;

    // Load the project with its own workspace: permissions are checked on the
    // workspace the project belongs to, never on a workspaceId sent by the client
    const existingProject = await prisma.project.findUnique({
      where: { id },
      include: {
        workspace: {
          include: { members: true },
        },
      },
    });

    if (!existingProject) {
      return res.status(404).json({ message: "Project not found" });
    }

    const isWorkspaceAdmin = existingProject.workspace.members.some(
      (member) => member.userId === userId && member.role === "ADMIN",
    );
    const isTeamLead = existingProject.team_lead === userId;

    if (!isWorkspaceAdmin && !isTeamLead) {
      return res.status(403).json({
        message: "You don't have permission to update this project",
      });
    }

    const project = await prisma.project.update({
      where: {
        id,
      },
      data: changes,
    });

    res.json({ project, message: "Project updated successfully" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.code || error.message });
  }
};

// Delete project: workspace admins and the project's team lead only.
// Tasks, their comments and the project members are removed by the
// database cascade (onDelete: Cascade in schema.prisma).
export const deleteProject = async (req, res) => {
  try {
    const { userId } = await req.auth();
    const { projectId } = req.params;

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { workspace: { include: { members: true } } },
    });

    // Someone outside the workspace gets the same answer as for a missing
    // project, so project ids cannot be probed
    const isWorkspaceMember = project?.workspace.members.some(
      (member) => member.userId === userId,
    );
    if (!project || !isWorkspaceMember) {
      return res.status(404).json({ message: "Project not found" });
    }

    const isWorkspaceAdmin = project.workspace.members.some(
      (member) => member.userId === userId && member.role === "ADMIN",
    );
    const isTeamLead = project.team_lead === userId;

    if (!isWorkspaceAdmin && !isTeamLead) {
      return res.status(403).json({
        message: "You don't have permission to delete this project",
      });
    }

    await prisma.project.delete({ where: { id: projectId } });

    return res.json({ projectId, message: "Project deleted successfully" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.code || error.message });
  }
};

//Add member to project
export const addMember = async (req, res) => {
  try {
    const { userId } = await req.auth();
    const { projectId } = req.params;
    const body = validateBody(addProjectMemberSchema, req, res);
    if (!body) return;
    const { email } = body;

    //check if user is project lead
    const project = await prisma.project.findUnique({
      where: {
        id: projectId,
      },
      include: {
        members: {
          include: {
            user: true,
          },
        },
        workspace: { include: { members: true } },
      },
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.team_lead !== userId) {
      return res.status(403).json({
        message: "Only project lead can add members",
      });
    }

    //check if user is already a member
    const existingMember = project.members.find(
      (member) => member.user.email === email,
    );

    if (existingMember) {
      return res.status(400).json({
        message: "User is already a member",
      });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    // Only members of the project's workspace can join the project
    if (!project.workspace.members.some((member) => member.userId === user.id)) {
      return res.status(400).json({
        message: "User is not a member of this workspace",
      });
    }

    const member = await prisma.projectMember.create({
      data: {
        userId: user.id,
        projectId,
      },
    });

    return res.status(200).json({
      message: "Member added successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.code || error.message });
  }
};
