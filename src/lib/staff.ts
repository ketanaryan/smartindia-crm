import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';

/** Resolves a staff member from an id, or from an exact full name sent by older UI controls. */
export async function findStaff(id?: string | null, name?: string | null) {
  if (!id && (!name || name === 'Unassigned')) return null;
  return prisma.user.findFirst({
    where: { ...(id ? { id } : { name: name! }), role: { not: Role.CLIENT }, status: 'ACTIVE' },
    select: { id: true, name: true, avatar: true },
  });
}
