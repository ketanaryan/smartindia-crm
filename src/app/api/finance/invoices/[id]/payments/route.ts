import { Role } from '@prisma/client';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole([Role.ADMIN, Role.FINANCE]);
    const { id } = await params;
    const body = await request.json();

    const paymentAmount = Number(body.amount);
    if (!paymentAmount || paymentAmount <= 0) {
      return jsonError('Payment amount must be greater than zero', 400);
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: { project: true }
    });

    if (!invoice) return jsonError('Invoice not found', 404);

    if (paymentAmount > invoice.balanceDue + 0.01) {
      return jsonError('Payment exceeds the outstanding balance.', 400);
    }

    const newAmountPaid = invoice.amountPaid + paymentAmount;
    const newBalanceDue = Math.max(0, invoice.total - newAmountPaid);
    const newStatus = newBalanceDue === 0 ? 'Paid' : 'Partially Paid';

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Payment record
      const payment = await tx.payment.create({
        data: {
          invoiceId: id,
          amount: paymentAmount,
          date: body.date || new Date().toISOString().split('T')[0],
          method: body.method || 'NEFT / RTGS',
          referenceNo: body.referenceNo || `TXN${Date.now()}`,
          recordedBy: user?.name || body.recordedBy || 'Finance Controller'
        }
      });

      // 2. Update Invoice balance and status
      const updatedInvoice = await tx.invoice.update({
        where: { id },
        data: {
          amountPaid: newAmountPaid,
          balanceDue: newBalanceDue,
          status: newStatus
        },
        include: {
          items: true,
          payments: { orderBy: { date: 'desc' } }
        }
      });

      // 3. If linked to Project, update project's paidAmount
      if (invoice.projectId) {
        await tx.project.update({
          where: { id: invoice.projectId },
          data: {
            paidAmount: { increment: paymentAmount }
          }
        });
      }

      // 4. Audit Log
      await tx.auditLog.create({
        data: {
          userName: user?.name || 'Finance Officer',
          action: 'UPDATE',
          entity: 'Invoice',
          details: `Recorded ₹${paymentAmount.toLocaleString('en-IN')} payment (${payment.method} ref: ${payment.referenceNo}) for invoice #${invoice.invoiceNumber}. New balance: ₹${newBalanceDue.toLocaleString('en-IN')}`,
          ipAddress: '127.0.0.1'
        }
      });

      // 5. System Notification
      await tx.notification.create({
        data: {
          title: `Payment Received — ₹${paymentAmount.toLocaleString('en-IN')}`,
          description: `${invoice.clientCompany} paid ₹${paymentAmount.toLocaleString('en-IN')} via ${payment.method} for #${invoice.invoiceNumber}`,
          type: 'success',
          actionLabel: 'View Invoice',
          actionTargetTab: 'finance'
        }
      });

      return { payment, invoice: updatedInvoice };
    }, { isolationLevel: 'Serializable' });

    return jsonSuccess(result, 201);
  } catch (error: any) {
    return handleAuthError(error);
  }
}
