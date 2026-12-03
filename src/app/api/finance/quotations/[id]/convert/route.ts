import { Role } from '@prisma/client';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { nextInvoiceNumber } from '@/lib/numbering';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole([Role.ADMIN, Role.FINANCE]);
    const { id } = await params;
    const body = await request.json();

    const quote = await prisma.quotation.findUnique({
      where: { id },
      include: { items: true, client: true }
    });

    if (!quote) return jsonError('Quotation not found', 404);

    if (quote.status === 'Converted to Invoice') {
      return jsonError('This quotation has already been converted to an invoice.', 409);
    }

    const invNum = await nextInvoiceNumber(prisma);
    const billingType = body.billingType || 'Advance Billing';

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Invoice
      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber: invNum,
          quotationNumber: quote.quotationNumber,
          quotationId: quote.id,
          clientId: quote.clientId,
          clientName: quote.clientName,
          clientCompany: quote.clientCompany,
          clientGst: quote.client?.gstin || 'PENDING',
          clientAddress: quote.client?.address || 'To be updated',
          date: new Date().toISOString().split('T')[0],
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          billingType,
          subtotal: quote.subtotal,
          discountAmount: Math.round((quote.subtotal * quote.discountPercent) / 100),
          gstType: quote.gstType,
          gstRate: quote.gstRate,
          gstAmount: quote.gstAmount,
          total: quote.total,
          amountPaid: 0,
          balanceDue: quote.total,
          status: 'Sent',
          items: {
            create: quote.items.map((it) => ({
              description: it.description,
              hsnSac: it.hsnSac,
              quantity: it.quantity,
              unitPrice: it.unitPrice,
              amount: it.amount
            }))
          }
        },
        include: { items: true }
      });

      // 2. Update quotation status
      await tx.quotation.update({
        where: { id: quote.id },
        data: { status: 'Converted to Invoice' }
      });

      // 3. Log Audit
      await tx.auditLog.create({
        data: {
          userName: user?.name || 'Finance Officer',
          action: 'CONVERT',
          entity: 'Invoice',
          details: `Converted Quotation #${quote.quotationNumber} into formal GST Tax Invoice #${invNum} (₹${quote.total.toLocaleString('en-IN')})`,
          ipAddress: '127.0.0.1'
        }
      });

      return invoice;
    });

    return jsonSuccess(result, 201);
  } catch (error: any) {
    return handleAuthError(error);
  }
}
