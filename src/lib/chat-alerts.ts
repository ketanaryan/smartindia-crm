import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { isProjectManager } from '@/lib/roles';

/**
 * Bell alert for a new message in a client channel: a client's message alerts the
 * admins and project managers, a staff message alerts the client.
 */
export async function notifyChatMessage({ projectId, sender }: { projectId: string; sender: { id: string; name: string; role: Role } }) {
  const project = await prisma.project.findUnique({ where: { id: projectId }, select: { title: true, client: { select: { portalUserId: true } } } });
  if (!project) return;

  let recipients: string[];
  if (sender.role === Role.CLIENT) {
    const staff = await prisma.user.findMany({
      where: { status: 'ACTIVE', role: { in: [Role.ADMIN, Role.DEVELOPER] } },
      select: { id: true, role: true, designation: true },
    });
    recipients = staff.filter((u) => u.role === Role.ADMIN || isProjectManager(u.designation)).map((u) => u.id);
  } else {
    recipients = project.client?.portalUserId ? [project.client.portalUserId] : [];
  }

  const alert = { title: 'New chat message', description: `${sender.name} wrote in ${project.title}.` };
  // One unread alert per sender and project is enough.
  const waiting = await prisma.notification.findMany({ where: { ...alert, read: false, userId: { in: recipients } }, select: { userId: true } });
  const alerted = new Set(waiting.map((n) => n.userId));
  await prisma.notification.createMany({
    data: recipients
      .filter((id) => id !== sender.id && !alerted.has(id))
      .map((userId) => ({ ...alert, userId, type: 'info', actionLabel: 'Open chat', actionTargetTab: 'chat' })),
  });
}
