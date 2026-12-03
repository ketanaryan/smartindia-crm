import prisma from '@/lib/prisma';
import { emailNewInquiry } from '@/lib/email';
import { jsonSuccess, jsonError, handleAuthError } from '@/lib/auth-guard';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { cleanDetails, createInquiryLead, hasContact } from '@/lib/inquiries';

/** Plain contact form, used when the AI assistant is offline. */
export async function POST(request: Request) {
  try {
    if (!rateLimit(`inquiry:${clientIp(request)}`, 5, 60 * 60 * 1000)) {
      return jsonError('Too many submissions. Please try again later.', 429);
    }
    const body = await request.json().catch(() => ({}));
    if (body.website) return jsonSuccess({ received: true }); // hidden field only bots fill in

    const details = cleanDetails(body);
    if (!details.name || !hasContact(details)) {
      return jsonError('Please give your name and a valid email or phone number.', 400);
    }
    const lead = await prisma.$transaction((tx) => createInquiryLead(tx, details, 'Website Form'));
    emailNewInquiry(lead.id);
    return jsonSuccess({ received: true }, 201);
  } catch (error) {
    return handleAuthError(error);
  }
}
