import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, getCurrentUser } from '@/lib/auth-guard';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const user = await getCurrentUser();

    const quote = await prisma.quotation.findUnique({
      where: { id },
      include: { items: true, client: true }
    });

    if (!quote) return jsonError('Quotation not found', 404);

    const invNum = `SMART/2026-27/${Math.floor(100 + Math.random() * 900)}`;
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
          clientGst: quote.client?.gstin || '27AAACA9812C1Z5',
          clientAddress: quote.client?.address || 'Corporate Park, Mumbai, MH',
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
    return jsonError(error.message, 500);
  }
}
