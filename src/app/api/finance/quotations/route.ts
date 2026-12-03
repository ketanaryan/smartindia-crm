import { Role } from '@prisma/client';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { nextQuotationNumber } from '@/lib/numbering';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';

export async function GET() {
  try {
    await requireRole([Role.FINANCE, Role.SALES]);
    const quotations = await prisma.quotation.findMany({
      include: { items: true },
      orderBy: { createdAt: 'desc' }
    });
    return jsonSuccess(quotations);
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole([Role.ADMIN, Role.FINANCE, Role.SALES]);
    const body = await request.json();

    const items = body.items || [];
    if (!items.length || !body.clientName || !body.clientCompany) {
      return jsonError('Client name, company and at least one line item are required.', 400);
    }
    const subtotal = items.reduce((acc: number, item: any) => acc + (Number(item.quantity) * Number(item.unitPrice)), 0);
    const discountPercent = Number(body.discountPercent || 0);
    const discountedSubtotal = subtotal * (1 - discountPercent / 100);
    const gstRate = 18;
    const gstAmount = Math.round((discountedSubtotal * gstRate) / 100);
    const total = discountedSubtotal + gstAmount;

    const quoteNum = await nextQuotationNumber(prisma);

    const quotation = await prisma.quotation.create({
      data: {
        quotationNumber: quoteNum,
        leadId: body.leadId,
        clientId: body.clientId,
        clientName: body.clientName,
        clientCompany: body.clientCompany,
        date: body.date || new Date().toISOString().split('T')[0],
        validUntil: body.validUntil || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        subtotal,
        discountPercent,
        gstType: body.gstType || 'CGST_SGST',
        gstRate,
        gstAmount,
        total,
        status: 'Draft',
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
      include: { items: true }
    });

    await prisma.auditLog.create({
      data: {
        userName: user?.name || 'Sales Rep',
        action: 'CREATE',
        entity: 'Invoice',
        details: `Created quotation #${quoteNum} for ${quotation.clientCompany} totaling ₹${total.toLocaleString('en-IN')}`,
        ipAddress: '127.0.0.1'
      }
    });

    return jsonSuccess(quotation, 201);
  } catch (error: any) {
    return handleAuthError(error);
  }
}
