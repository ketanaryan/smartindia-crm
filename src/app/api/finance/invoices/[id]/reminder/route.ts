import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';
import { clientIp } from '@/lib/rate-limit';

/**
 * Prepares a WhatsApp payment reminder as a click-to-chat link. The staff member
 * presses send in WhatsApp; nothing is dispatched automatically.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireRole([Role.ADMIN, Role.FINANCE]);
    const { id } = await params;

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: { client: true, project: true },
    });
    if (!invoice) return jsonError('Invoice not found', 404);

    let phone = (invoice.client?.phone || invoice.project?.clientPhone || '').replace(/\D/g, '');
    if (phone.length === 10) phone = `91${phone}`;
    if (phone.length < 11) return jsonError('This client has no valid phone number on record.', 400);

    const message = `Hello ${invoice.clientName}, a reminder that invoice ${invoice.invoiceNumber} has an outstanding balance of Rs. ${invoice.balanceDue.toLocaleString('en-IN')}, due ${invoice.dueDate}. Thank you.`;

    await prisma.invoice.update({ where: { id }, data: { whatsappReminderCount: { increment: 1 } } });
    await prisma.auditLog.create({
      data: {
        userName: user.name,
        action: 'UPDATE',
        entity: 'Invoice',
        details: `Prepared WhatsApp payment reminder for ${invoice.invoiceNumber} (${invoice.clientCompany})`,
        ipAddress: clientIp(request),
      },
    });

    return jsonSuccess({ whatsappUrl: `https://wa.me/${phone}?text=${encodeURIComponent(message)}` });
  } catch (error) {
    return handleAuthError(error);
  }
}
