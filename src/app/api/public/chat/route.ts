import prisma from '@/lib/prisma';
import { emailNewInquiry } from '@/lib/email';
import { jsonSuccess, jsonError, handleAuthError } from '@/lib/auth-guard';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { AiUnavailableError, isAiConfigured } from '@/lib/ai';
import { answerVisitor, ChatTurn, companyName } from '@/lib/assistant';
import { cleanDetails, createInquiryLead, hasContact, updateInquiryLead } from '@/lib/inquiries';

export const dynamic = 'force-dynamic';

const MAX_MESSAGE_LENGTH = 1000;
const MAX_VISITOR_MESSAGES = 30;

export async function GET() {
  try {
    const packages = await prisma.servicePackage.findMany({
      where: { active: true },
      select: { name: true },
      orderBy: { name: 'asc' },
    });
    return jsonSuccess({ enabled: isAiConfigured(), companyName: companyName(), packages: packages.map((p) => p.name) });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    const body = await request.json().catch(() => ({}));
    const message = String(body.message || '').trim();
    if (!message || message.length > MAX_MESSAGE_LENGTH) {
      return jsonError(`Please send a message of up to ${MAX_MESSAGE_LENGTH} characters.`, 400);
    }
    if (!isAiConfigured()) return jsonError('The assistant is offline.', 503);

    // Per-visitor and whole-site caps keep abuse from running up the AI bill.
    const dailyCap = Number(process.env.CHAT_DAILY_LIMIT || 2000);
    if (!rateLimit(`chat:${ip}`, 20, 10 * 60 * 1000) || !rateLimit('chat:all', dailyCap, 24 * 60 * 60 * 1000)) {
      return jsonError('Too many messages right now. Please try again later.', 429);
    }

    // The transcript lives on the server, so a visitor cannot forge earlier turns.
    const inquiry = body.sessionId
      ? await prisma.chatInquiry.findUnique({ where: { id: String(body.sessionId) } })
      : await prisma.chatInquiry.create({ data: {} });
    if (!inquiry) return jsonError('This chat has expired. Please refresh the page.', 404);
    if (inquiry.visitorMessages >= MAX_VISITOR_MESSAGES) {
      return jsonError('This chat has reached its limit. Our team will follow up with you.', 429);
    }

    // Claim this turn so two parallel requests cannot both write the same chat.
    const claim = await prisma.chatInquiry.updateMany({
      where: { id: inquiry.id, visitorMessages: inquiry.visitorMessages },
      data: { visitorMessages: { increment: 1 } },
    });
    if (!claim.count) return jsonError('Please wait for the previous reply.', 409);

    const history = [...(inquiry.messages as unknown as ChatTurn[]), { role: 'user' as const, content: message }];
    const answer = await answerVisitor(history);
    const reply = String(answer.reply || '').slice(0, 4000);
    const details = cleanDetails(answer);

    let newLeadId = '';
    await prisma.$transaction(async (tx) => {
      let leadId = inquiry.leadId;
      if (leadId) await updateInquiryLead(tx, leadId, details);
      else if (hasContact(details)) leadId = newLeadId = (await createInquiryLead(tx, details, 'Website Chat')).id;

      await tx.chatInquiry.update({
        where: { id: inquiry.id },
        data: {
          leadId,
          messages: [...history, { role: 'assistant', content: reply }] as any,
          details: details as any,
          needsHuman: inquiry.needsHuman || Boolean(answer.needsHuman),
        },
      });

      if (answer.needsHuman && !inquiry.needsHuman) {
        await tx.notification.create({
          data: {
            title: 'Website visitor wants a person',
            description: `${details.name || 'A visitor'} asked for follow-up. See AI Assistant inquiries.`,
            type: 'alert',
            actionLabel: 'View chat',
            actionTargetTab: 'assistant',
          },
        });
      }
    });

    if (newLeadId) emailNewInquiry(newLeadId);

    return jsonSuccess({ sessionId: inquiry.id, reply });
  } catch (error) {
    if (error instanceof AiUnavailableError) return jsonError('The assistant is unavailable right now.', 503);
    return handleAuthError(error);
  }
}
