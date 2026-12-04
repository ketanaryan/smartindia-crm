import { Prisma, Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { isDeliveryLead, isProjectManager } from '@/lib/roles';

export const PRIORITIES = ['Urgent', 'High', 'Medium', 'Low'] as const;
export const TASK_STATUSES = ['Pending', 'In Progress', 'Review', 'Completed'] as const;

/** People who can be assigned delivery work, with their current open workload. */
export async function listDevelopers() {
  const developers = await prisma.user.findMany({
    where: { role: Role.DEVELOPER, status: 'ACTIVE' },
    select: {
      id: true,
      name: true,
      avatar: true,
      designation: true,
      department: true,
      assignedTasks: {
        where: { status: { not: 'Completed' } },
        select: { estimatedHours: true, actualHours: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  return developers.map(({ assignedTasks, ...d }) => ({
    ...d,
    isProjectManager: isProjectManager(d.designation),
    openTasks: assignedTasks.length,
    openHours: assignedTasks.reduce((sum, t) => sum + Math.max(0, t.estimatedHours - t.actualHours), 0),
  }));
}

export interface NewTaskInput {
  title: string;
  description?: string;
  assignedToId?: string | null;
  priority?: string;
  deadline: string;
  estimatedHours?: number;
}

/** Creates a task and notifies the assignee, inside the caller's transaction. */
export async function createTask(tx: Prisma.TransactionClient, projectId: string, input: NewTaskInput) {
  const assignee = input.assignedToId
    ? await tx.user.findFirst({
        where: { id: input.assignedToId, role: { in: [Role.DEVELOPER, Role.ADMIN] }, status: 'ACTIVE' },
      })
    : null;

  const task = await tx.task.create({
    data: {
      projectId,
      title: input.title.trim().slice(0, 200),
      description: input.description?.slice(0, 4000),
      assignedToId: assignee?.id,
      assignedToName: assignee?.name || 'Unassigned',
      assignedAvatar: assignee?.avatar,
      priority: PRIORITIES.includes(input.priority as any) ? input.priority! : 'Medium',
      status: 'Pending',
      deadline: input.deadline,
      estimatedHours: Math.min(500, Math.max(1, Number(input.estimatedHours) || 8)),
    },
  });

  if (assignee) await notifyAssignee(tx, assignee.id, task.title, task.deadline);
  return task;
}

export function notifyAssignee(tx: Prisma.TransactionClient, userId: string, title: string, deadline: string) {
  return tx.notification.create({
    data: {
      userId,
      title: 'Task assigned to you',
      description: `"${title}" is due ${deadline}.`,
      type: 'info',
      actionLabel: 'Open tasks',
      actionTargetTab: 'projects',
    },
  });
}

/** Tells the admins, project managers and the client that a task moved forward. */
export async function notifyProgress(tx: Prisma.TransactionClient, projectId: string, title: string, status: string, actorId: string) {
  const project = await tx.project.findUnique({ where: { id: projectId }, select: { title: true, client: { select: { portalUserId: true } } } });
  if (!project) return;
  const staff = await tx.user.findMany({
    where: { status: 'ACTIVE', role: { in: [Role.ADMIN, Role.DEVELOPER] } },
    select: { id: true, role: true, designation: true },
  });
  const recipients = [
    ...staff.filter(isDeliveryLead).map((u) => ({ userId: u.id, actionTargetTab: 'projects' })),
    ...(project.client?.portalUserId ? [{ userId: project.client.portalUserId, actionTargetTab: 'client-portal' }] : []),
  ].filter((r) => r.userId !== actorId);
  await tx.notification.createMany({
    data: recipients.map((r) => ({
      ...r,
      title: status === 'Completed' ? 'Task completed' : 'Task progress update',
      description: `"${title}" on ${project.title} is now ${status}.`,
      type: status === 'Completed' ? 'success' : 'info',
      actionLabel: 'View progress',
    })),
  });
}
