import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { nextInvoiceNumber } from '@/lib/numbering';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';

export async function GET() {
  try {
    const viewer = await requireRole([Role.FINANCE, Role.SALES, Role.DEVELOPER, Role.CLIENT]);
    const invoices = await prisma.invoice.findMany({
      where: viewer.role === Role.CLIENT ? { client: { portalUserId: viewer.id } } : undefined,
      include: {
        items: true,
        payments: { orderBy: { date: 'desc' } },
        project: true,
        client: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const now = new Date();
    // Auto-compute overdue status if dueDate has passed and balanceDue > 0
    const formatted = invoices.map((inv) => {
      let status = inv.status;
      if (status !== 'Paid' && new Date(inv.dueDate) < now && inv.balanceDue > 0) {
        status = 'Overdue';
      }

      return {
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        quotationNumber: inv.quotationNumber || undefined,
        projectId: inv.projectId || undefined,
        clientName: inv.clientName,
        clientCompany: inv.clientCompany,
        clientGst: inv.clientGst,
        clientAddress: inv.clientAddress,
        date: inv.date,
        dueDate: inv.dueDate,
        billingType: inv.billingType as any,
        subtotal: inv.subtotal,
        discountAmount: inv.discountAmount,
        gstType: inv.gstType as any,
        gstRate: inv.gstRate,
        gstAmount: inv.gstAmount,
        total: inv.total,
        amountPaid: inv.amountPaid,
        balanceDue: inv.balanceDue,
        status: status as any,
        whatsappReminderCount: inv.whatsappReminderCount,
        items: inv.items.map((it) => ({
          id: it.id,
          description: it.description,
          hsnSac: it.hsnSac,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          amount: it.amount
        })),
        paymentHistory: inv.payments.map((p) => ({
          id: p.id,
          invoiceId: p.invoiceId,
          amount: p.amount,
          date: p.date,
          method: p.method as any,
          referenceNo: p.referenceNo,
          recordedBy: p.recordedBy
        }))
      };
    });

    return jsonSuccess(formatted);
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole([Role.ADMIN, Role.FINANCE]);
    const body = await request.json();

    const items = body.items || [];
    if (!items.length || !body.clientName || !body.clientCompany) {
      return jsonError('Client name, company and at least one line item are required.', 400);
    }
    const subtotal = items.reduce((acc: number, item: any) => acc + (Number(item.quantity) * Number(item.unitPrice)), 0);
    const discountAmount = Number(body.discountAmount || 0);
    const discounted = Math.max(0, subtotal - discountAmount);
    const gstRate = 18;
    const gstAmount = Math.round((discounted * gstRate) / 100);
    const total = discounted + gstAmount;

    const invNum = body.invoiceNumber || (await nextInvoiceNumber(prisma));

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: invNum,
        projectId: body.projectId,
        clientId: body.clientId,
        clientName: body.clientName,
        clientCompany: body.clientCompany,
        clientGst: body.clientGst || 'PENDING',
        clientAddress: body.clientAddress || 'To be updated',
        date: body.date || new Date().toISOString().split('T')[0],
        dueDate: body.dueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        billingType: body.billingType || 'Milestone Installment',
        subtotal,
        discountAmount,
        gstType: body.gstType || 'CGST_SGST',
        gstRate,
        gstAmount,
        total,
        amountPaid: 0,
        balanceDue: total,
        status: 'Sent',
        items: {
          create: items.map((it: any) => ({
            description: it.description,
            hsnSac: it.hsnSac || '998314',
            quantity: Number(it.quantity || 1),
            unitPrice: Number(it.unitPrice || 0),
            amount: Number(it.quantity || 1) * Number(it.unitPrice || 0)
          }))
        }
      },
      include: { items: true, payments: true }
    });

    await prisma.auditLog.create({
      data: {
        userName: user?.name || 'Finance Officer',
        action: 'CREATE',
        entity: 'Invoice',
        details: `Created GST Tax Invoice #${invNum} for ${invoice.clientCompany} totaling ₹${total.toLocaleString('en-IN')}`,
        ipAddress: '127.0.0.1'
      }
    });

    return jsonSuccess(invoice, 201);
  } catch (error: any) {
    return handleAuthError(error);
  }
}
