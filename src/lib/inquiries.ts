import { Prisma, Role } from '@prisma/client';
import prisma from '@/lib/prisma';

export interface InquiryDetails {
  name: string;
  company: string;
  email: string;
  phone: string;
  interestedPackage: string;
  requirements: string;
  budgetInr: number;
  timeline: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function cleanDetails(raw: Partial<Record<keyof InquiryDetails, unknown>>): InquiryDetails {
  const text = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
  const email = text(raw.email, 200).toLowerCase();
  const phone = text(raw.phone, 30);
  const digits = phone.replace(/\D/g, '').length;
  const budget = Number(raw.budgetInr);
  return {
    name: text(raw.name, 120),
    company: text(raw.company, 160),
    email: EMAIL.test(email) ? email : '',
    phone: digits >= 10 && digits <= 15 ? phone : '',
    interestedPackage: text(raw.interestedPackage, 120),
    requirements: text(raw.requirements, 3000),
    budgetInr: Number.isFinite(budget) && budget > 0 && budget < 1e10 ? budget : 0,
    timeline: text(raw.timeline, 200),
  };
}

export function hasContact(d: InquiryDetails) {
  return Boolean(d.email || d.phone);
}

/** The sales rep currently holding the fewest open leads. */
export async function leastLoadedSalesRep(tx: Prisma.TransactionClient) {
  const reps = await tx.user.findMany({
    where: { role: Role.SALES, status: 'ACTIVE' },
    select: {
      id: true,
      name: true,
      avatar: true,
      _count: { select: { assignedLeads: { where: { stage: { notIn: ['Won', 'Lost'] } } } } },
    },
  });
  return reps.sort((a, b) => a._count.assignedLeads - b._count.assignedLeads)[0];
}

async function leadFields(tx: Prisma.TransactionClient, d: InquiryDetails) {
  const pkg = d.interestedPackage
    ? await tx.servicePackage.findFirst({ where: { name: { equals: d.interestedPackage, mode: 'insensitive' } } })
    : null;
  const requirements = [
    d.requirements || 'Website inquiry',
    d.interestedPackage && `Package of interest: ${d.interestedPackage}`,
    d.budgetInr && `Stated budget: Rs. ${d.budgetInr.toLocaleString('en-IN')}`,
    d.timeline && `Timeline: ${d.timeline}`,
  ]
    .filter(Boolean)
    .join('\n');
  return {
    name: d.name || 'Website visitor',
    company: d.company || 'Individual',
    email: d.email,
    phone: d.phone,
    requirements,
    dealValue: pkg?.price ?? d.budgetInr,
  };
}

/**
 * Creates a lead for an anonymous inquiry. It never merges into an existing lead:
 * a visitor must not be able to overwrite records by typing someone else's email.
 */
export async function createInquiryLead(tx: Prisma.TransactionClient, d: InquiryDetails, source: string) {
  const rep = await leastLoadedSalesRep(tx);
  const duplicate = await tx.lead.findFirst({
    where: { OR: [...(d.email ? [{ email: d.email }] : []), ...(d.phone ? [{ phone: d.phone }] : [])] },
    select: { name: true },
  });
  const lead = await tx.lead.create({
    data: {
      ...(await leadFields(tx, d)),
      source,
      stage: 'New Lead',
      assignedToId: rep?.id,
      assignedToName: rep?.name || 'Unassigned',
      assignedAvatar: rep?.avatar,
      activities: {
        create: {
          author: 'AI Assistant',
          type: 'SYSTEM',
          content: `Captured from ${source}.${duplicate ? ` Possible duplicate of existing lead "${duplicate.name}".` : ''}`,
        },
      },
    },
  });
  // The assigned sales person and every admin get the alert. With no sales person, all staff see it.
  const admins = rep ? await tx.user.findMany({ where: { role: Role.ADMIN, status: 'ACTIVE' }, select: { id: true } }) : [];
  const recipients = rep ? [rep.id, ...admins.map((a) => a.id)] : [null];
  await tx.notification.createMany({
    data: recipients.map((userId) => ({
      userId,
      title: 'New website inquiry',
      description: `${lead.name} (${lead.company}) asked about ${d.interestedPackage || 'your services'}. ${d.phone || d.email}`,
      type: 'success',
      actionLabel: 'Open pipeline',
      actionTargetTab: 'leads',
    })),
  });
  await tx.auditLog.create({
    data: {
      userName: 'AI Assistant',
      action: 'CREATE',
      entity: 'Lead',
      details: `Captured ${source} lead ${lead.name} (${lead.company})`,
      ipAddress: 'public',
    },
  });
  return lead;
}

/** Refreshes a lead from later turns of the same chat, until staff start working it. */
export async function updateInquiryLead(tx: Prisma.TransactionClient, leadId: string, d: InquiryDetails) {
  const lead = await tx.lead.findUnique({ where: { id: leadId } });
  if (!lead || lead.stage !== 'New Lead') return;
  const fields = await leadFields(tx, d);
  await tx.lead.update({
    where: { id: leadId },
    data: { ...fields, email: fields.email || lead.email, phone: fields.phone || lead.phone },
  });
}
