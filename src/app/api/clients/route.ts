import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { nextInvoiceNumber } from '@/lib/numbering';
import { jsonSuccess, jsonError, requireAuth, requireRole, handleAuthError } from '@/lib/auth-guard';

export async function GET() {
  try {
    const user = await requireAuth();
    const clients = await prisma.client.findMany({
      where: user.role === Role.CLIENT ? { portalUserId: user.id } : undefined,
      include: {
        projects: {
          include: {
            milestones: true,
            tasks: true
          }
        },
        invoices: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = clients.map((c) => ({
      id: c.id,
      companyName: c.companyName,
      clientSpoc: c.clientSpoc,
      email: c.email,
      phone: c.phone,
      gstin: c.gstin,
      address: c.address,
      industry: c.industry,
      portalAccessEnabled: c.portalAccessEnabled,
      hasPortalLogin: Boolean(c.portalUserId),
      portalLoginUsername: c.portalLoginUsername || `client.${c.companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      onboardedDate: c.onboardedDate,
      accountManager: c.accountManager,
      totalContractValue: c.totalContractValue,
      activeProjectsCount: c.activeProjectsCount,
      status: c.status as any
    }));

    return jsonSuccess(formatted);
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
    const body = await request.json();

    // 1. Validation
    if (!body.companyName || !body.clientSpoc || !body.email || !body.gstin || !body.phone) {
      return jsonError('Company, contact person, email, phone and GSTIN are required.', 400);
    }

    const contractValue = Number(body.totalContractValue);
    if (!(contractValue > 0)) return jsonError('Contract value must be greater than zero.', 400);
    const scope = body.projectScope || {};
    const advancePercent = Math.min(100, Math.max(0, Number(scope.initialAdvancePercent ?? body.initialAdvancePercent ?? 40)));
    const advanceAmount = Math.round((contractValue * advancePercent) / 100);
    const gstRate = 18;
    const gstAmount = Math.round((advanceAmount * gstRate) / 100);
    const totalInvoice = advanceAmount + gstAmount;

    // 2. Atomic Transaction: Create Client, Kickoff Project, Advance GST Tax Invoice, and Channels
    const result = await prisma.$transaction(async (tx) => {
      // Create Client
      const client = await tx.client.create({
        data: {
          companyName: body.companyName,
          clientSpoc: body.clientSpoc,
          email: body.email,
          phone: body.phone,
          gstin: body.gstin.toUpperCase(),
          address: body.address || 'To be updated',
          industry: body.industry || 'Technology & Manufacturing',
          portalAccessEnabled: body.portalAccessEnabled !== false,
          portalLoginUsername: body.portalLoginUsername || body.email.split('@')[0],
          accountManager: body.accountManager || user.name,
          totalContractValue: contractValue,
          activeProjectsCount: 1,
          status: 'Active',
          onboardedDate: new Date().toISOString().split('T')[0]
        }
      });

      // Kickoff Project
      const targetDate = new Date();
      targetDate.setMonth(targetDate.getMonth() + 3);

      const project = await tx.project.create({
        data: {
          clientId: client.id,
          title: scope.title || body.projectTitle || `${client.companyName} Implementation`,
          clientName: client.clientSpoc,
          clientCompany: client.companyName,
          clientEmail: client.email,
          clientPhone: client.phone,
          techStack: scope.techStack || body.techStack || [],
          budget: contractValue,
          invoicedAmount: advanceAmount,
          paidAmount: 0,
          health: 'On Track',
          status: 'Active',
          progress: 5,
          startDate: new Date().toISOString().split('T')[0],
          targetDate: targetDate.toISOString().split('T')[0],
          scopeSummary: body.scopeSummary || `Comprehensive enterprise rollout and integration architecture for ${client.companyName}`,
          finalInvoiceGenerated: false,
          milestones: {
            create: [
              {
                title: 'Phase 1: Architecture & Project Setup',
                amount: advanceAmount,
                status: 'In Progress',
                dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                completionPercent: 20
              },
              {
                title: 'Phase 2: Core Platform Development & API Ingestion Sprints',
                amount: Math.round(contractValue * 0.35),
                status: 'Pending',
                dueDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                completionPercent: 0
              },
              {
                title: 'Phase 3: Production Hardening, Load Testing & Client Handover',
                amount: contractValue - advanceAmount - Math.round(contractValue * 0.35),
                status: 'Pending',
                dueDate: targetDate.toISOString().split('T')[0],
                completionPercent: 0
              }
            ]
          },
          tasks: {
            create: [
              {
                title: 'Client onboarding session and document collection',
                priority: 'High',
                status: 'Pending',
                deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                estimatedHours: 8,
                assignedToName: 'Unassigned'
              }
            ]
          }
        }
      });

      // Advance GST Tax Invoice
      const invNum = await nextInvoiceNumber(tx);
      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber: invNum,
          projectId: project.id,
          clientId: client.id,
          clientName: client.clientSpoc,
          clientCompany: client.companyName,
          clientGst: client.gstin,
          clientAddress: client.address,
          date: new Date().toISOString().split('T')[0],
          dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          billingType: 'Advance Billing',
          subtotal: advanceAmount,
          discountAmount: 0,
          gstType: 'CGST_SGST',
          gstRate,
          gstAmount,
          total: totalInvoice,
          amountPaid: 0,
          balanceDue: totalInvoice,
          status: 'Sent',
          items: {
            create: {
              description: `Initial ${advancePercent}% Advance Retainer — Project Kickoff: ${project.title}`,
              hsnSac: '998314',
              quantity: 1,
              unitPrice: advanceAmount,
              amount: advanceAmount
            }
          }
        }
      });

      // Dual-Channel Chat
      await tx.chatChannel.create({
        data: {
          projectId: project.id,
          name: `${client.companyName} - Internal Engineering`,
          type: 'internal',
          isClientVisible: false
        }
      });

      await tx.chatChannel.create({
        data: {
          projectId: project.id,
          name: `${client.companyName} - Client Support & Deliverables`,
          type: 'client',
          isClientVisible: true
        }
      });

      // Audit Log & Notification
      await tx.auditLog.create({
        data: {
          userName: user?.name || 'Super Admin',
          action: 'CREATE',
          entity: 'Lead',
          details: `Onboarded enterprise client ${client.companyName} (GSTIN: ${client.gstin}) with contract ₹${contractValue.toLocaleString('en-IN')}`,
          ipAddress: '127.0.0.1'
        }
      });

      await tx.notification.create({
        data: {
          title: 'Client Onboarded Successfully',
          description: `${client.companyName} added to directory with active kickoff project and invoice #${invNum}`,
          type: 'success',
          actionLabel: 'View Directory',
          actionTargetTab: 'projects'
        }
      });

      return { client, project, invoice };
    });

    return jsonSuccess(result, 201);
  } catch (error: any) {
    return handleAuthError(error);
  }
}
