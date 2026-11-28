import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, getCurrentUser } from '@/lib/auth-guard';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();

    const invoice = await prisma.invoice.findUnique({
      where: { id }
    });

    if (!invoice) return jsonError('Invoice not found', 404);

    const updated = await prisma.invoice.update({
      where: { id },
      data: {
        whatsappReminderCount: { increment: 1 }
      }
    });

    await prisma.auditLog.create({
      data: {
        userName: user?.name || 'Finance Officer',
        action: 'UPDATE',
        entity: 'Invoice',
        details: `Dispatched WhatsApp Payment Reminder (Alert #${updated.whatsappReminderCount}) to ${invoice.clientCompany} (${invoice.clientName}) for overdue balance ₹${invoice.balanceDue.toLocaleString('en-IN')}`,
        ipAddress: '127.0.0.1'
      }
    });

    return jsonSuccess({
      success: true,
      whatsappReminderCount: updated.whatsappReminderCount,
      recipient: invoice.clientName,
      company: invoice.clientCompany,
      balanceDue: invoice.balanceDue
    });
  } catch (error: any) {
    return jsonError(error.message, 500);
  }
}
