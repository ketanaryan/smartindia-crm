import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { emailTaskAssigned } from '@/lib/email';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';
import { clientIp } from '@/lib/rate-limit';
import { findStaff } from '@/lib/staff';
import { createTask } from '@/lib/tasks';
import { isDeliveryLead } from '@/lib/roles';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireRole([Role.DEVELOPER]);
    if (!isDeliveryLead(user)) return jsonError('Only the admin or project manager can assign tasks.', 403);
    const { id } = await params;
    const body = await request.json();

    if (!String(body.title || '').trim() || !body.deadline) {
      return jsonError('Task title and deadline are required.', 400);
    }
    const assignee = await findStaff(body.assignedToId, body.assignedToName || body.assignedTo);

    const task = await prisma.$transaction(async (tx) => {
      const created = await createTask(tx, id, { ...body, assignedToId: assignee?.id });
      await tx.auditLog.create({
        data: {
          userName: user.name,
          action: 'CREATE',
          entity: 'Task',
          details: `Added task "${created.title}" assigned to ${created.assignedToName}`,
          ipAddress: clientIp(request),
        },
      });
      return created;
    });

    if (task.assignedToId) emailTaskAssigned([task.id]);
    return jsonSuccess(task, 201);
  } catch (error) {
    return handleAuthError(error);
  }
}
