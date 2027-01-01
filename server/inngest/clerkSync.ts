import { prisma } from "../configs/db.js";

/*
 * Copies Clerk events (users, organizations, invitations) into the database.
 * Every handler is idempotent: Inngest may deliver an event twice or retry it,
 * and Clerk events can arrive out of order, so creations and updates use
 * upsert and deletions use deleteMany (no error when the row is already gone).
 * A real failure (for example a member whose user is not synced yet) still
 * throws, and Inngest retries it later.
 */

type ClerkUser = {
  id: string;
  first_name?: string | null;
  last_name?: string | null;
  image_url?: string | null;
  email_addresses?: { email_address: string }[];
};

type ClerkOrganization = {
  id: string;
  name: string;
  slug: string;
  created_by: string;
  image_url?: string | null;
};

type ClerkInvitation = {
  user_id: string;
  organization_id: string;
  role_name?: string;
};

const userFields = (data: ClerkUser) => {
  const email = data.email_addresses?.[0]?.email_address ?? "";
  const fullName = [data.first_name, data.last_name].filter(Boolean).join(" ");
  return {
    email,
    // Clerk users may have no first or last name: fall back to the e-mail
    name: fullName || email,
    image: data.image_url ?? "",
  };
};

export const upsertUser = async (data: ClerkUser) => {
  const fields = userFields(data);
  await prisma.user.upsert({
    where: { id: data.id },
    create: { id: data.id, ...fields },
    update: fields,
  });
};

export const deleteUser = async (data: { id: string }) => {
  await prisma.user.deleteMany({ where: { id: data.id } });
};

const workspaceFields = (data: ClerkOrganization) => ({
  name: data.name,
  slug: data.slug,
  ownerId: data.created_by,
  image_url: data.image_url ?? "",
});

const upsertMember = async (
  userId: string,
  workspaceId: string,
  role: "ADMIN" | "MEMBER",
) => {
  await prisma.workspaceMember.upsert({
    where: { userId_workspaceId: { userId, workspaceId } },
    create: { userId, workspaceId, role },
    update: { role },
  });
};

export const createWorkspace = async (data: ClerkOrganization) => {
  const fields = workspaceFields(data);
  await prisma.workspace.upsert({
    where: { id: data.id },
    create: { id: data.id, ...fields },
    update: fields,
  });
  // The creator is the first admin
  await upsertMember(data.created_by, data.id, "ADMIN");
};

export const updateWorkspace = async (data: ClerkOrganization) => {
  const fields = workspaceFields(data);
  await prisma.workspace.upsert({
    where: { id: data.id },
    create: { id: data.id, ...fields },
    update: fields,
  });
};

export const deleteWorkspace = async (data: { id: string }) => {
  await prisma.workspace.deleteMany({ where: { id: data.id } });
};

const roleMap: Record<string, "ADMIN" | "MEMBER"> = {
  "org:admin": "ADMIN",
  "org:member": "MEMBER",
};

export const addInvitedMember = async (data: ClerkInvitation) => {
  const role = roleMap[data.role_name ?? ""] || "MEMBER";
  await upsertMember(data.user_id, data.organization_id, role);
};
