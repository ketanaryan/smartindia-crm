import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';
import { clientIp } from '@/lib/rate-limit';
import { isWindowOpen, sendText, sendWelcomeTemplate, WhatsAppError } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    await requireRole([Role.SALES]);
    const { id } = await params;
    const lead = await prisma.lead.findUnique({
      where: { id },
      include: { whatsappMessages: { orderBy: { createdAt: 'desc' }, take: 200 } },
    });
    if (!lead) return jsonError('Lead not found.', 404);
    return jsonSuccess({
      lead: {
        id: lead.id,
        name: lead.name,
        company: lead.company,
        phone: lead.phone,
        stage: lead.stage,
        requirements: lead.requirements,
        whatsappAiPaused: lead.whatsappAiPaused,
        whatsappOptOut: lead.whatsappOptOut,
      },
      windowOpen: isWindowOpen(lead.lastInboundAt),
      messages: lead.whatsappMessages.reverse(),
    });
  } catch (error) {
    return handleAuthError(error);
  }
}

/** A staff member replies. Replying by hand pauses the AI for this lead. */
export async function POST(request: Request, { params }: Context) {
  try {
    const user = await requireRole([Role.SALES]);
    const { id } = await params;
    const body = await request.json();
    const lead = await prisma.lead.findUnique({ where: { id } });
    if (!lead) return jsonError('Lead not found.', 404);

    const text = String(body.text || '').trim();
    if (!body.template) {
      if (!text) return jsonError('Type a message first.', 400);
      if (!isWindowOpen(lead.lastInboundAt)) {
        return jsonError('The customer has not written in the last 24 hours. WhatsApp only allows the approved template now.', 409);
      }
    }
    const message = body.template ? await sendWelcomeTemplate(lead, user.name) : await sendText(lead, text, user.name);
    if (!body.template) await prisma.lead.update({ where: { id }, data: { whatsappAiPaused: true } });
    await prisma.auditLog.create({
      data: { userName: user.name, action: 'CREATE', entity: 'WhatsAppMessage', details: `Sent WhatsApp message to ${lead.name}`, ipAddress: clientIp(request) },
    });
    return jsonSuccess(message, 201);
  } catch (error) {
    if (error instanceof WhatsAppError) return jsonError(error.message, 502);
    return handleAuthError(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    await requireRole([Role.SALES]);
    const { id } = await params;
    const { aiPaused } = await request.json();
    if (typeof aiPaused !== 'boolean') return jsonError('aiPaused must be true or false.', 400);
    await prisma.lead.update({ where: { id }, data: { whatsappAiPaused: aiPaused } });
    return jsonSuccess({ aiPaused });
  } catch (error) {
    return handleAuthError(error);
  }
}
