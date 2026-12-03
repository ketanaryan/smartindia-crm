import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, requireRole, handleAuthError } from '@/lib/auth-guard';
import { isAiConfigured } from '@/lib/ai';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireRole([Role.SALES]);
    const inquiries = await prisma.chatInquiry.findMany({
      where: { visitorMessages: { gt: 0 } },
      include: { lead: { select: { id: true, name: true, company: true, stage: true, assignedToName: true } } },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });
    return jsonSuccess({
      aiEnabled: isAiConfigured(),
      inquiries: inquiries.map(({ id, ...i }) => ({ ...i, id: id.slice(0, 8), key: i.createdAt.getTime() + id.slice(0, 8) })),
    });
  } catch (error) {
    return handleAuthError(error);
  }
}
