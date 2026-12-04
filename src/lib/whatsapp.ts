import { Lead, Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { AiUnavailableError, isAiConfigured } from '@/lib/ai';
import { answerVisitor, ChatTurn, AssistantAnswer } from '@/lib/assistant';
import { cleanDetails, leastLoadedSalesRep } from '@/lib/inquiries';
import { rateLimit } from '@/lib/rate-limit';
import { emitRealtimeEvent } from '@/lib/realtime';
import { alertRepAndAdmins } from '@/lib/alerts';
import { matchPackage, PACKAGE_LINE, packageFromNotes } from '@/lib/package-match';

export const graphBase = () =>
  `${process.env.META_GRAPH_URL || 'https://graph.facebook.com'}/${process.env.META_GRAPH_VERSION || 'v27.0'}`;

export const WINDOW_MS = 24 * 60 * 60 * 1000;

export function isWhatsAppConfigured() {
  return Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
}

/** WhatsApp only allows free text within 24 hours of the customer's last message. */
export function isWindowOpen(lastInboundAt: Date | null) {
  return Boolean(lastInboundAt && Date.now() - lastInboundAt.getTime() < WINDOW_MS);
}

/** Digits with country code, or '' if this is not a usable number. */
export function toWaNumber(phone: string) {
  const raw = (phone || '').trim();
  let digits = raw.replace(/\D/g, '');
  if (!raw.startsWith('+')) {
    digits = digits.replace(/^0+/, '');
    if (digits.length === 10) digits = (process.env.WHATSAPP_DEFAULT_COUNTRY_CODE || '91') + digits;
  }
  return digits.length >= 11 && digits.length <= 15 && !/^\d{0,3}0+$/.test(digits) ? digits : '';
}

export class WhatsAppError extends Error {}

const recipientOf = (lead: Pick<Lead, 'waId' | 'phone'>) => lead.waId || toWaNumber(lead.phone);

async function deliver(lead: Lead, message: Record<string, unknown>, record: { body: string; sentBy: string }) {
  if (!isWhatsAppConfigured()) throw new WhatsAppError('WhatsApp is not configured on the server.');
  if (lead.whatsappOptOut) throw new WhatsAppError('This customer asked not to be messaged on WhatsApp.');
  const recipient = recipientOf(lead);
  if (!recipient) throw new WhatsAppError('This lead has no usable WhatsApp number.');

  let waMessageId: string | undefined;
  let failure = '';
  try {
    const response = await fetch(`${graphBase()}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        // A numeric id is a phone number; anything else is a WhatsApp user id.
        ...(/^\d+$/.test(recipient) ? { to: recipient } : { recipient }),
        ...message,
      }),
      signal: AbortSignal.timeout(20_000),
    });
    const result = await response.json().catch(() => null);
    waMessageId = result?.messages?.[0]?.id;
    if (!response.ok || !waMessageId) failure = result?.error?.message || `HTTP ${response.status}`;
  } catch (error) {
    failure = error instanceof Error ? error.message : 'Network error';
  }

  const saved = await prisma.whatsAppMessage.create({
    data: {
      leadId: lead.id,
      direction: 'OUT',
      ...record,
      waMessageId,
      status: failure ? 'failed' : 'sent',
      error: failure || null,
    },
  });
  if (failure) {
    console.error(`WhatsApp send failed for lead ${lead.id}: ${failure}`);
    throw new WhatsAppError(`WhatsApp rejected the message: ${failure}`);
  }
  if (!lead.waId) await prisma.lead.update({ where: { id: lead.id }, data: { waId: recipient } });
  emitRealtimeEvent({ type: 'whatsapp.message', leadId: lead.id, direction: 'OUT' });
  return saved;
}

export function sendText(lead: Lead, body: string, sentBy: string) {
  const text = body.trim().slice(0, 4000);
  return deliver(lead, { type: 'text', text: { body: text } }, { body: text, sentBy });
}

/** The approved welcome / follow-up template, usable at any time. */
export function sendWelcomeTemplate(lead: Lead, sentBy: string) {
  const name = process.env.WHATSAPP_WELCOME_TEMPLATE;
  if (!name) throw new WhatsAppError('WHATSAPP_WELCOME_TEMPLATE is not set.');
  const firstName = lead.name.trim().split(/\s+/)[0]?.slice(0, 60) || 'there';
  // Template variables, in order: {{1}} first name, then the package they picked.
  const values = [
    process.env.WHATSAPP_TEMPLATE_HAS_NAME !== 'false' && firstName,
    process.env.WHATSAPP_TEMPLATE_HAS_PACKAGE === 'true' && (packageFromNotes(lead.requirements) || 'website'),
  ].filter((v): v is string => Boolean(v));
  return deliver(
    lead,
    {
      type: 'template',
      template: {
        name,
        language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'en' },
        ...(values.length ? { components: [{ type: 'body', parameters: values.map((text) => ({ type: 'text', text })) }] } : {}),
      },
    },
    { body: `[Template message "${name}"${values.length ? `: ${values.join(', ')}` : ''}]`, sentBy }
  );
}

/** First message to a new lead. Does nothing until WhatsApp and a template are configured. */
export async function greetNewLead(leadId: string) {
  if (!isWhatsAppConfigured() || !process.env.WHATSAPP_WELCOME_TEMPLATE) return;
  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: { _count: { select: { whatsappMessages: true } } },
  });
  if (!lead || lead._count.whatsappMessages > 0 || !recipientOf(lead)) return;
  try {
    await sendWelcomeTemplate(lead, 'Automatic welcome');
  } catch (error) {
    if (!(error instanceof WhatsAppError)) throw error;
    await notify(lead, `WhatsApp welcome to ${lead.name} failed`, error.message, 'warning');
  }
}

function notify(lead: Lead, title: string, description: string, type = 'info') {
  return alertRepAndAdmins(prisma, lead.assignedToId, {
    title,
    description: description.slice(0, 300),
    type,
    actionLabel: 'Open WhatsApp',
    actionTargetTab: 'whatsapp',
  });
}

/** Meta attaches this to the first message of someone who tapped a click-to-WhatsApp ad. */
interface AdReferral {
  headline?: string;
  body?: string;
  source_url?: string;
}

async function adDetails(referral: AdReferral) {
  const headline = String(referral.headline || '').slice(0, 200);
  const body = String(referral.body || '').slice(0, 500);
  const packages = await prisma.servicePackage.findMany({ where: { active: true } });
  const pkg = matchPackage(`${headline} ${body}`, packages);
  const notes = [`Came from a WhatsApp ad: ${[headline, body].filter(Boolean).join(' - ') || 'no ad text'}`, pkg && PACKAGE_LINE + pkg.name]
    .filter(Boolean)
    .join('\n');
  return { campaignName: headline || 'Click-to-WhatsApp ad', notes, dealValue: pkg?.price || 0 };
}

async function findLeadByWaId(waId: string) {
  const direct = await prisma.lead.findFirst({ where: { waId }, orderBy: { updatedAt: 'desc' } });
  if (direct || !/^\d+$/.test(waId)) return direct;
  // Phone numbers were typed in many formats, so compare digits only.
  const rows = await prisma.$queryRaw<{ id: string; phone: string }[]>`
    SELECT "id", "phone" FROM "Lead"
    WHERE right(regexp_replace("phone", '[^0-9]', '', 'g'), 10) = ${waId.slice(-10)}
    ORDER BY "updatedAt" DESC LIMIT 20`;
  const match = rows.find((row) => toWaNumber(row.phone) === waId);
  return match ? prisma.lead.findUnique({ where: { id: match.id } }) : null;
}

function createWhatsAppLead(waId: string, profileName: string, ad?: Awaited<ReturnType<typeof adDetails>>) {
  return prisma.$transaction(async (tx) => {
    const rep = await leastLoadedSalesRep(tx);
    return tx.lead.create({
      data: {
        name: profileName || 'WhatsApp contact',
        company: 'Individual',
        email: '',
        phone: /^\d+$/.test(waId) ? `+${waId}` : '',
        waId,
        source: 'WhatsApp',
        requirements: ad?.notes || 'Started a conversation on WhatsApp.',
        campaignName: ad?.campaignName,
        dealValue: ad?.dealValue || 0,
        stage: 'New Lead',
        assignedToId: rep?.id,
        assignedToName: rep?.name || 'Unassigned',
        assignedAvatar: rep?.avatar,
        activities: { create: { author: 'WhatsApp', type: 'SYSTEM', content: ad ? `Lead created from the WhatsApp ad "${ad.campaignName}".` : 'Lead created from an incoming WhatsApp message.' } },
      },
    });
  });
}

function messageText(message: any): string {
  const text =
    message.text?.body ||
    message.button?.text ||
    message.interactive?.button_reply?.title ||
    message.interactive?.list_reply?.title ||
    message[message.type]?.caption;
  if (text) return String(text).slice(0, 4000);
  return `[Customer sent: ${String(message.type || 'unsupported message').slice(0, 30)} - open WhatsApp to view it]`;
}

/** Stores one incoming message. Returns what to answer, or null for repeats and opt-outs. */
export async function recordIncoming(message: any, contacts: any[] = []) {
  const waId = String(message.from || message.from_user_id || '').slice(0, 128);
  if (!waId || !message.id || message.type === 'reaction') return null;
  const waMessageId = String(message.id);
  if (await prisma.whatsAppMessage.findUnique({ where: { waMessageId } })) return null;

  const contact = contacts.find((c) => c.wa_id === waId || c.user_id === waId) || contacts[0];
  const ad = message.referral ? await adDetails(message.referral) : undefined;
  const known = await findLeadByWaId(waId);
  let lead = known || (await createWhatsAppLead(waId, String(contact?.profile?.name || '').slice(0, 120), ad));
  const body = messageText(message);
  const sentAt = new Date(Number(message.timestamp) * 1000 || Date.now());
  const optOut = /^\s*(stop|unsubscribe|opt ?out)\s*[.!]?\s*$/i.test(body);
  const optIn = /^\s*start\s*[.!]?\s*$/i.test(body);

  let saved;
  try {
    saved = await prisma.whatsAppMessage.create({ data: { leadId: lead.id, direction: 'IN', body, waMessageId } });
    emitRealtimeEvent({ type: 'whatsapp.message', leadId: lead.id, direction: 'IN' });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return null;
    throw error;
  }

  // Someone already in the CRM tapped an ad: record it, and keep the package if none is noted yet.
  if (known && ad) {
    await prisma.leadActivity.create({ data: { leadId: known.id, author: 'WhatsApp', type: 'SYSTEM', content: ad.notes } });
    if (!packageFromNotes(known.requirements) && packageFromNotes(ad.notes)) {
      lead = await prisma.lead.update({ where: { id: known.id }, data: { requirements: `${known.requirements}\n${ad.notes}` } });
    }
  }

  const quietBefore = !lead.lastInboundAt || sentAt.getTime() - lead.lastInboundAt.getTime() > 60 * 60 * 1000;
  const updated = await prisma.lead.update({
    where: { id: lead.id },
    data: {
      waId,
      lastInboundAt: sentAt,
      ...(optOut ? { whatsappOptOut: true } : optIn ? { whatsappOptOut: false } : {}),
      // A first reply means contact has been made.
      ...(lead.stage === 'New Lead' && !optOut ? { stage: 'Contacted' } : {}),
    },
  });

  if (optOut) {
    await notify(updated, 'WhatsApp opt-out', `${updated.name} asked to stop receiving messages.`, 'warning');
    return null;
  }
  if (!known && ad) await notify(updated, `New WhatsApp ad lead: ${updated.name}`, body, 'success');
  else if (quietBefore) await notify(updated, `WhatsApp reply from ${updated.name}`, body, 'success');
  return { leadId: updated.id, messageId: saved.id };
}

const STATUS_RANK: Record<string, number> = { sent: 1, delivered: 2, read: 3, failed: 4 };

export async function recordStatus(status: any) {
  const next = String(status.status || '');
  if (!STATUS_RANK[next] || !status.id) return;
  const message = await prisma.whatsAppMessage.findUnique({ where: { waMessageId: String(status.id) }, include: { lead: true } });
  if (!message || STATUS_RANK[next] <= (STATUS_RANK[message.status] || 0)) return;
  const error = next === 'failed' ? String(status.errors?.[0]?.title || status.errors?.[0]?.message || 'Delivery failed') : null;
  await prisma.whatsAppMessage.update({ where: { id: message.id }, data: { status: next, error } });
  if (error) await notify(message.lead, `WhatsApp message to ${message.lead.name} failed`, error, 'warning');
}

/** Adds what the customer said to the lead, without replacing anything staff or the ad form provided. */
async function saveAnswers(leadId: string, answer: AssistantAnswer) {
  const lead = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!lead) return;
  const d = cleanDetails(answer);
  const marker = '\n\nFrom WhatsApp chat:\n';
  const notes = [
    d.requirements,
    d.interestedPackage && `Package of interest: ${d.interestedPackage}`,
    d.budgetInr && `Stated budget: Rs. ${d.budgetInr.toLocaleString('en-IN')}`,
    d.timeline && `Timeline: ${d.timeline}`,
  ]
    .filter(Boolean)
    .join('\n');
  const pkg = d.interestedPackage
    ? await prisma.servicePackage.findFirst({ where: { name: { equals: d.interestedPackage, mode: 'insensitive' } } })
    : null;
  const value = pkg?.price || d.budgetInr;
  await prisma.lead.update({
    where: { id: leadId },
    data: {
      ...(notes ? { requirements: lead.requirements.split(marker)[0] + marker + notes } : {}),
      ...(d.email && !lead.email ? { email: d.email } : {}),
      ...(d.company && lead.company === 'Individual' ? { company: d.company } : {}),
      ...(d.name && lead.name === 'WhatsApp contact' ? { name: d.name } : {}),
      ...(!lead.dealValue && value ? { dealValue: value } : {}),
    },
  });
}

// For these, the stored requirement came from the customer, so the assistant may see it.
const CUSTOMER_SOURCES = ['Meta Ads', 'Instagram Direct', 'WhatsApp', 'Website Chat', 'Website Form'];

const newestIncoming = (leadId: string) =>
  prisma.whatsAppMessage.findFirst({ where: { leadId, direction: 'IN' }, orderBy: { createdAt: 'desc' } });

async function replyOnce(leadId: string, messageId: string) {
  // Customers often send several short messages in a row: answer them together.
  await new Promise((resolve) => setTimeout(resolve, Number(process.env.WHATSAPP_REPLY_DELAY_MS ?? 4000)));
  if ((await newestIncoming(leadId))?.id !== messageId) return;

  const lead = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!lead || lead.whatsappOptOut || lead.whatsappAiPaused) return;
  if (process.env.WHATSAPP_AI_AUTOREPLY === 'false' || !isAiConfigured() || !isWhatsAppConfigured()) return;
  const daily = Number(process.env.WHATSAPP_AI_DAILY_LIMIT) || 1000;
  if (!rateLimit(`wa-ai:${leadId}`, 30, 60 * 60 * 1000) || !rateLimit('wa-ai-day', daily, WINDOW_MS)) {
    await notify(lead, 'WhatsApp reply needed', `The automatic reply limit was reached for ${lead.name}.`, 'warning');
    return;
  }

  const recent = await prisma.whatsAppMessage.findMany({
    where: { leadId, status: { not: 'failed' } },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });
  const history: ChatTurn[] = recent.reverse().map((m) => ({ role: m.direction === 'IN' ? 'user' : 'assistant', content: m.body }));
  if (history[0]?.role === 'assistant') history.unshift({ role: 'user', content: '(The customer submitted an enquiry.)' });

  try {
    const answer = await answerVisitor(history, {
      kind: 'whatsapp',
      known: CUSTOMER_SOURCES.includes(lead.source)
        ? `Name: ${lead.name}\nCompany: ${lead.company}\nEmail: ${lead.email || 'not given'}\nEnquiry: ${lead.requirements}`.slice(0, 2000)
        : `Name: ${lead.name}`,
    });
    // A newer message or a staff takeover may have arrived while the model was writing.
    if ((await newestIncoming(leadId))?.id !== messageId) return;
    const current = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!current || current.whatsappAiPaused || current.whatsappOptOut || !answer.reply.trim()) return;
    await sendText(current, answer.reply, 'AI Assistant');
    await saveAnswers(leadId, answer);
    if (answer.needsHuman) {
      await notify(current, `${current.name} needs a person on WhatsApp`, answer.requirements || 'Please follow up soon.', 'warning');
    }
  } catch (error) {
    if (!(error instanceof AiUnavailableError) && !(error instanceof WhatsAppError)) throw error;
    await notify(lead, 'WhatsApp reply needed', `The automatic reply to ${lead.name} could not be sent.`, 'warning');
  }
}

const queues = new Map<string, Promise<void>>();

/** Replies run one at a time per lead, so a customer never gets two answers to one burst. */
export function autoReply(leadId: string, messageId: string) {
  const next: Promise<void> = (queues.get(leadId) || Promise.resolve())
    .then(() => replyOnce(leadId, messageId))
    .catch((error) => console.error('WhatsApp auto reply error:', error))
    .finally(() => {
      if (queues.get(leadId) === next) queues.delete(leadId);
    });
  queues.set(leadId, next);
  return next;
}
