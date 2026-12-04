import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { emailTaskAssigned } from '@/lib/email';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';
import { clientIp } from '@/lib/rate-limit';
import { findStaff } from '@/lib/staff';
import { notifyAssignee, notifyProgress, PRIORITIES, TASK_STATUSES } from '@/lib/tasks';
import { isDeliveryLead } from '@/lib/roles';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string; taskId: string }> }) {
  try {
    const user = await requireRole([Role.DEVELOPER]);
    const { id, taskId } = await params;
    const body = await request.json();

    const existing = await prisma.task.findFirst({ where: { id: taskId, projectId: id } });
    if (!existing) return jsonError('Task not found on this project.', 404);

    // Developers report progress on their own tasks; everything else is up to the admin or project manager.
    if (!isDeliveryLead(user)) {
      const manages = ['priority', 'deadline', 'assignedToId'].some((k) => body[k] !== undefined);
      if (existing.assignedToId !== user.id || manages) return jsonError('You can only update the progress of your own tasks.', 403);
    }

    const data: Record<string, unknown> = {};
    if (TASK_STATUSES.includes(body.status)) data.status = body.status;
    if (PRIORITIES.includes(body.priority)) data.priority = body.priority;
    if (body.deadline) data.deadline = String(body.deadline);
    if (Number(body.incrementHours) > 0) data.actualHours = { increment: Number(body.incrementHours) };

    if (body.assignedToId !== undefined) {
      const assignee = await findStaff(body.assignedToId, null);
      data.assignedToId = assignee?.id ?? null;
      data.assignedToName = assignee?.name ?? 'Unassigned';
      data.assignedAvatar = assignee?.avatar ?? null;
    }
    if (!Object.keys(data).length) return jsonError('Nothing to update.', 400);

    const task = await prisma.$transaction(async (tx) => {
      const updated = await tx.task.update({ where: { id: taskId }, data });
      if (updated.assignedToId && updated.assignedToId !== existing.assignedToId) {
        await notifyAssignee(tx, updated.assignedToId, updated.title, updated.deadline);
      }
      // Project progress follows the share of completed tasks.
      if (data.status) {
        const tasks = await tx.task.findMany({ where: { projectId: id }, select: { status: true } });
        const done = tasks.filter((t) => t.status === 'Completed').length;
        await tx.project.update({
          where: { id },
          data: { progress: Math.round((done / tasks.length) * 100) },
        });
      }
      if (updated.status !== existing.status) await notifyProgress(tx, id, updated.title, updated.status, user.id);
      await tx.auditLog.create({
        data: {
          userName: user.name,
          action: data.status ? 'STATUS_CHANGE' : 'UPDATE',
          entity: 'Task',
          details: `Updated task "${updated.title}"`,
          ipAddress: clientIp(request),
        },
      });
      return updated;
    });

    if (task.assignedToId && task.assignedToId !== existing.assignedToId) emailTaskAssigned([task.id]);
    return jsonSuccess(task);
  } catch (error) {
    return handleAuthError(error);
  }
}
