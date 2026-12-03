import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, requireRole, handleAuthError } from '@/lib/auth-guard';
import { isAiConfigured } from '@/lib/ai';
import { isWhatsAppConfigured } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

/** Conversation list, newest activity first. */
export async function GET() {
  try {
    await requireRole([Role.SALES]);
    const latest = await prisma.whatsAppMessage.findMany({
      distinct: ['leadId'],
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: {
        lead: {
          select: { id: true, name: true, company: true, phone: true, stage: true, assignedToName: true, whatsappAiPaused: true, whatsappOptOut: true },
        },
      },
    });
    return jsonSuccess({
      configured: isWhatsAppConfigured(),
      template: Boolean(process.env.WHATSAPP_WELCOME_TEMPLATE),
      aiReplies: isAiConfigured() && process.env.WHATSAPP_AI_AUTOREPLY !== 'false',
      conversations: latest.map(({ lead, body, direction, createdAt, status }) => ({ lead, body, direction, createdAt, status })),
    });
  } catch (error) {
    return handleAuthError(error);
  }
}
