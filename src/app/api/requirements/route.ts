import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireAuth, handleAuthError, assertProjectAccess } from '@/lib/auth-guard';
import { isDeliveryLead } from '@/lib/roles';
import { rateLimit } from '@/lib/rate-limit';
import { emitRealtimeEvent } from '@/lib/realtime';

/**
 * A client sends the details of their project. It is saved as a requirement form,
 * posted in the project's client chat, and the admins and project managers are alerted.
 */
export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    if (user.role !== Role.CLIENT) return jsonError('Only clients can send project details here.', 403);
    if (!rateLimit(`requirements:${user.id}`, 10, 60 * 60 * 1000)) return jsonError('Too many submissions. Please try again later.', 429);

    const body = await request.json().catch(() => ({}));
    const text = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
    const summary = text(body.summary, 300);
    const details = text(body.details, 3000);
    const targetDate = text(body.targetDate, 20);
    const budget = Math.min(1e10, Math.max(0, Number(body.budget) || 0));
    if (!summary || !details) return jsonError('Please say what you need and describe the details.', 400);

    await assertProjectAccess(user, String(body.projectId));
    const project = await prisma.project.findUniqueOrThrow({ where: { id: String(body.projectId) } });

    const content = [
      `PROJECT DETAILS: ${summary}`,
      details,
      budget && `Budget: Rs. ${budget.toLocaleString('en-IN')}`,
      targetDate && `Needed by: ${targetDate}`,
    ]
      .filter(Boolean)
      .join('\n');

    const message = await prisma.$transaction(async (tx) => {
      await tx.requirementForm.create({
        data: { clientId: project.clientId, projectId: project.id, scopeSummary: summary, functionalSpecs: details, techStack: [], budget, targetDate },
      });
      const channel =
        (await tx.chatChannel.findFirst({ where: { projectId: project.id, isClientVisible: true } })) ||
        (await tx.chatChannel.create({ data: { projectId: project.id, name: 'Client Project Channel', type: 'client', isClientVisible: true } }));
      const staff = await tx.user.findMany({
        where: { status: 'ACTIVE', role: { in: [Role.ADMIN, Role.DEVELOPER] } },
        select: { id: true, role: true, designation: true },
      });
      await tx.notification.createMany({
        data: staff.filter(isDeliveryLead).map((u) => ({
          userId: u.id,
          title: 'Client sent project details',
          description: `${user.name} for ${project.title}: ${summary}`,
          type: 'alert',
          actionLabel: 'Open chat',
          actionTargetTab: 'chat',
        })),
      });
      return tx.message.create({
        data: { channelId: channel.id, senderId: user.id, senderName: user.name, senderRole: 'Client', senderAvatar: user.avatar || null, content },
      });
    });

    emitRealtimeEvent({
      type: 'chat.message',
      isClientVisible: true,
      projectId: project.id,
      message: {
        id: message.id,
        channel: 'client',
        projectId: project.id,
        senderName: message.senderName,
        senderAvatar: message.senderAvatar,
        senderRole: message.senderRole,
        content,
        timestamp: message.createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      },
    });

    return jsonSuccess({ received: true }, 201);
  } catch (error) {
    return handleAuthError(error);
  }
}
