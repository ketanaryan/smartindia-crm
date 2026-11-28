import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, getCurrentUser } from '@/lib/auth-guard';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        client: true,
        tasks: { orderBy: { createdAt: 'desc' } },
        milestones: { orderBy: { dueDate: 'asc' } },
        invoices: { include: { payments: true } },
        channels: true
      }
    });

    if (!project) return jsonError('Project not found', 404);
    return jsonSuccess(project);
  } catch (error: any) {
    return jsonError(error.message, 500);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const user = await getCurrentUser();

    const existingProject = await prisma.project.findUnique({
      where: { id },
      include: { client: true, invoices: true }
    });

    if (!existingProject) {
      return jsonError('Project not found', 404);
    }

    const updateData: any = {};
    if (body.health) updateData.health = body.health;
    if (body.progress !== undefined) updateData.progress = Number(body.progress);
    if (body.title) updateData.title = body.title;
    if (body.targetDate) updateData.targetDate = body.targetDate;

    // --- IDEMPOTENT PROJECT COMPLETION HOOK ---
    let generatedFinalInvoice: any = null;
    if (body.status === 'Completed' && existingProject.status !== 'Completed') {
      updateData.status = 'Completed';
      updateData.progress = 100;

      // Check remaining unbilled balance
      const remainingUnbilled = Math.max(0, existingProject.budget - existingProject.invoicedAmount);

      if (remainingUnbilled > 0 && !existingProject.finalInvoiceGenerated) {
        const gstRate = 18;
        const gstAmount = Math.round((remainingUnbilled * gstRate) / 100);
        const totalAmount = remainingUnbilled + gstAmount;
        const invNum = `SMART/2026-27/${Math.floor(100 + Math.random() * 900)}`;

        generatedFinalInvoice = await prisma.invoice.create({
          data: {
            invoiceNumber: invNum,
            projectId: existingProject.id,
            clientId: existingProject.clientId,
            clientName: existingProject.clientName,
            clientCompany: existingProject.clientCompany,
            clientGst: existingProject.client.gstin,
            clientAddress: existingProject.client.address,
            date: new Date().toISOString().split('T')[0],
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            billingType: 'Final Completion',
            subtotal: remainingUnbilled,
            discountAmount: 0,
            gstType: 'CGST_SGST',
            gstRate,
            gstAmount,
            total: totalAmount,
            amountPaid: 0,
            balanceDue: totalAmount,
            status: 'Sent',
            items: {
              create: {
                description: `Final Project Completion Billing & Handover Settlement: ${existingProject.title}`,
                hsnSac: '998314',
                quantity: 1,
                unitPrice: remainingUnbilled,
                amount: remainingUnbilled
              }
            }
          }
        });

        updateData.finalInvoiceGenerated = true;
        updateData.finalInvoiceId = generatedFinalInvoice.id;
        updateData.invoicedAmount = existingProject.budget;

        await prisma.auditLog.create({
          data: {
            userName: user?.name || 'Project Manager',
            action: 'CREATE',
            entity: 'Invoice',
            details: `Auto-generated final completion tax invoice #${invNum} (₹${totalAmount.toLocaleString('en-IN')}) for project "${existingProject.title}"`,
            ipAddress: '127.0.0.1'
          }
        });

        await prisma.notification.create({
          data: {
            title: 'Project Completed & Final Invoice Issued',
            description: `Project "${existingProject.title}" completed. Final tax invoice #${invNum} dispatched for remaining balance ₹${totalAmount.toLocaleString('en-IN')}.`,
            type: 'success',
            actionLabel: 'View Invoice',
            actionTargetTab: 'finance'
          }
        });
      }
    } else if (body.status) {
      updateData.status = body.status;
    }

    const updatedProject = await prisma.project.update({
      where: { id },
      data: updateData,
      include: {
        tasks: true,
        milestones: true,
        invoices: true
      }
    });

    await prisma.auditLog.create({
      data: {
        userName: user?.name || 'Project Manager',
        action: 'UPDATE',
        entity: 'Project',
        details: `Updated project "${updatedProject.title}": ${JSON.stringify(updateData)}`,
        ipAddress: '127.0.0.1'
      }
    });

    return jsonSuccess({
      project: updatedProject,
      finalInvoice: generatedFinalInvoice
    });
  } catch (error: any) {
    console.error('Error updating project:', error);
    return jsonError(error.message, 500);
  }
}
