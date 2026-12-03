import { Resend } from 'resend';
import { after } from 'next/server';
import prisma from '@/lib/prisma';
import { companyName } from '@/lib/assistant';
import { rateLimit } from '@/lib/rate-limit';

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

interface Email {
  to: string;
  subject: string;
  text: string;
  idempotencyKey: string;
}

async function send({ idempotencyKey, ...email }: Email) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({ from: process.env.EMAIL_FROM!, ...email }, { idempotencyKey });
  if (error) console.error(`Email ${idempotencyKey} failed: ${error.name}: ${error.message}`);
  else console.log(`Email ${idempotencyKey} sent: ${data?.id}`);
}

/** Runs after the response, so a slow or failing email never breaks the request. */
function queue(work: () => Promise<void>) {
  if (!isEmailConfigured()) return;
  after(() => work().catch((error) => console.error('Email error:', error)));
}

const appUrl = () => (process.env.NEXTAUTH_URL || '').replace(/\/$/, '');

/** Acknowledges a website inquiry and alerts the sales rep it was assigned to. */
export function emailNewInquiry(leadId: string) {
  queue(async () => {
    const lead = await prisma.lead.findUnique({ where: { id: leadId }, include: { assignedTo: true } });
    if (!lead) return;

    // The address was typed by an anonymous visitor: send fixed wording only, and cap repeats.
    if (lead.email && rateLimit(`ack:${lead.email}`, 2, 24 * 60 * 60 * 1000)) {
      await send({
        to: lead.email,
        subject: `We received your inquiry - ${companyName()}`,
        text: `Hello,\n\nThank you for contacting ${companyName()}. We have received your inquiry and a member of our team will get in touch with you.\n\nIf you did not contact us, you can ignore this message.\n\n${companyName()}`,
        idempotencyKey: `inquiry-ack/${lead.id}`,
      });
    }

    if (lead.assignedTo?.email) {
      await send({
        to: lead.assignedTo.email,
        subject: 'New inquiry assigned to you',
        text: `A new inquiry from ${lead.source} is assigned to you.\n\nName: ${lead.name}\nCompany: ${lead.company}\nEmail: ${lead.email || '-'}\nPhone: ${lead.phone || '-'}\n\n${lead.requirements}\n\n${appUrl()}`,
        idempotencyKey: `inquiry-rep/${lead.id}`,
      });
    }
  });
}

/** Tells developers about tasks newly assigned to them. */
export function emailTaskAssigned(taskIds: string[]) {
  queue(async () => {
    const tasks = await prisma.task.findMany({
      where: { id: { in: taskIds } },
      include: { assignedTo: true, project: { select: { title: true } } },
    });
    // One at a time to stay within the provider's rate limit.
    for (const task of tasks) {
      if (!task.assignedTo?.email) continue;
      await send({
        to: task.assignedTo.email,
        subject: `Task assigned: ${task.title}`,
        text: `Hello ${task.assignedTo.name},\n\nYou have been assigned a task on ${task.project.title}.\n\nTask: ${task.title}\nPriority: ${task.priority}\nDue: ${task.deadline}\nEstimate: ${task.estimatedHours}h\n\n${task.description || ''}\n\n${appUrl()}`,
        idempotencyKey: `task-assigned/${task.id}/${task.assignedToId}`,
      });
    }
  });
}
