import { Prisma, Role } from '@prisma/client';

type Alert = Omit<Prisma.NotificationCreateManyInput, 'userId'>;

/** Alerts the assigned sales person and every admin. Without a sales person, all staff see it. */
export async function alertRepAndAdmins(db: Prisma.TransactionClient, repId: string | null | undefined, alert: Alert) {
  const admins = repId ? await db.user.findMany({ where: { role: Role.ADMIN, status: 'ACTIVE' }, select: { id: true } }) : [];
  const recipients = repId ? [...new Set([repId, ...admins.map((a) => a.id)])] : [null];
  await db.notification.createMany({ data: recipients.map((userId) => ({ ...alert, userId })) });
}
