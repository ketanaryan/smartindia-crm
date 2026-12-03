import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { emailTaskAssigned } from '@/lib/email';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';
import { clientIp } from '@/lib/rate-limit';
import { createTask } from '@/lib/tasks';
import { isProjectManager } from '@/lib/roles';

/** Saves the tasks a project manager approved from a proposal. */
export async function POST(request: Request) {
  try {
    const user = await requireRole([Role.DEVELOPER]);
    if (user.role !== Role.ADMIN && !isProjectManager(user.designation)) {
      return jsonError('Only a project manager or admin can plan and assign tasks.', 403);
    }
    const { projectId, tasks } = await request.json();
    if (!Array.isArray(tasks) || !tasks.length || tasks.length > 20) {
      return jsonError('Select between 1 and 20 tasks.', 400);
    }
    if (tasks.some((t) => !String(t.title || '').trim() || !/^\d{4}-\d{2}-\d{2}$/.test(t.deadline))) {
      return jsonError('Every task needs a title and a deadline.', 400);
    }
    const project = await prisma.project.findUnique({ where: { id: String(projectId || '') } });
    if (!project) return jsonError('Project not found.', 404);

    const created = await prisma.$transaction(async (tx) => {
      const rows = [];
      for (const task of tasks) rows.push(await createTask(tx, project.id, task));
      await tx.auditLog.create({
        data: {
          userName: user.name,
          action: 'CREATE',
          entity: 'Task',
          details: `Approved ${rows.length} AI-proposed task(s) for "${project.title}"`,
          ipAddress: clientIp(request),
        },
      });
      return rows;
    });

    emailTaskAssigned(created.map((t) => t.id));
    return jsonSuccess({ created: created.length }, 201);
  } catch (error) {
    return handleAuthError(error);
  }
}
