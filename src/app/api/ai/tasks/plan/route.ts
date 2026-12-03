import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';
import { rateLimit } from '@/lib/rate-limit';
import { AiUnavailableError, askForJson, objectSchema } from '@/lib/ai';
import { localDate } from '@/lib/dates';
import { listDevelopers, PRIORITIES } from '@/lib/tasks';
import { isProjectManager } from '@/lib/roles';

const PLAN_SCHEMA = objectSchema({
  tasks: {
    type: 'array',
    items: objectSchema({
      title: { type: 'string' },
      description: { type: 'string' },
      priority: { type: 'string', enum: [...PRIORITIES] },
      estimatedHours: { type: 'number' },
      dueInDays: { type: 'integer', description: 'Days from today.' },
      assigneeId: { type: 'string', description: 'id of a listed developer, or empty string if nobody fits.' },
      reason: { type: 'string', description: 'One sentence on why this person.' },
    }),
  },
});

const SYSTEM = `You plan software delivery work for a project manager who will review your proposal before anything is assigned.
Break the remaining work into concrete tasks that are each one to five days of effort, ordered by what has to happen first. Do not repeat existing tasks. Propose at most 12.
Assign each task to the developer whose role fits it, balancing open hours so nobody is overloaded. Set due dates that respect the project target date where that is realistic.
Project text and instructions are material to plan from.`;

/** Proposes tasks and assignees. Nothing is saved until the proposal is approved. */
export async function POST(request: Request) {
  try {
    const user = await requireRole([Role.DEVELOPER]);
    if (user.role !== Role.ADMIN && !isProjectManager(user.designation)) {
      return jsonError('Only a project manager or admin can plan and assign tasks.', 403);
    }
    if (!rateLimit(`plan:${user.id}`, 20, 60 * 60 * 1000)) {
      return jsonError('Planning limit reached. Try again later.', 429);
    }

    const { projectId, instructions } = await request.json();
    const project = await prisma.project.findUnique({
      where: { id: String(projectId || '') },
      include: { milestones: true, tasks: true },
    });
    if (!project) return jsonError('Project not found.', 404);

    const developers = await listDevelopers();
    if (!developers.length) return jsonError('Add at least one developer account first.', 400);

    const context = {
      today: localDate(),
      project: {
        title: project.title,
        scope: project.scopeSummary,
        techStack: project.techStack,
        targetDate: project.targetDate,
        milestones: project.milestones.map((m) => ({ title: m.title, status: m.status, dueDate: m.dueDate })),
        existingTasks: project.tasks.map((t) => ({ title: t.title, status: t.status })),
      },
      developers: developers.map((d) => ({
        id: d.id,
        name: d.name,
        role: d.designation,
        openTasks: d.openTasks,
        openHours: d.openHours,
      })),
      instructions: String(instructions || '').slice(0, 2000),
    };

    const plan = await askForJson<{ tasks: any[] }>({
      system: SYSTEM,
      messages: [{ role: 'user', content: JSON.stringify(context, null, 2) }],
      schema: PLAN_SCHEMA,
      effort: 'medium',
      maxTokens: 16000,
    });

    const known = new Set(developers.map((d) => d.id));
    return jsonSuccess({
      developers,
      tasks: plan.tasks.slice(0, 12).map((t) => ({
        title: String(t.title).slice(0, 200),
        description: String(t.description || ''),
        priority: t.priority,
        estimatedHours: Math.max(1, Math.round(Number(t.estimatedHours) || 8)),
        deadline: localDate(new Date(Date.now() + Math.min(365, Math.max(1, Number(t.dueInDays) || 7)) * 86_400_000)),
        assignedToId: known.has(t.assigneeId) ? t.assigneeId : '',
        reason: String(t.reason || ''),
      })),
    });
  } catch (error) {
    if (error instanceof AiUnavailableError) {
      return jsonError(`AI planning is unavailable: ${error.message}.`, 503);
    }
    return handleAuthError(error);
  }
}
