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

    // 1. Fetch Lead
    const lead = await prisma.lead.findUnique({
      where: { id },
      include: { activities: true }
    });

    if (!lead) {
      return jsonError('Lead not found', 404);
    }

    if (lead.isConverted && lead.convertedClientId && lead.convertedProjectId) {
      return jsonError('Lead has already been converted to an active Client & Project', 400);
    }

    const contractValue = lead.dealValue > 0 ? lead.dealValue : 1200000;
    const advanceAmount = Math.round(contractValue * 0.4); // 40% Advance
    const gstRate = 18;
    const gstAmount = Math.round((advanceAmount * gstRate) / 100);
    const invoiceTotal = advanceAmount + gstAmount;

    // 2. Atomic Transaction Execution
    const result = await prisma.$transaction(async (tx) => {
      // a. Find or create Client
      let client = await tx.client.findFirst({
        where: { email: lead.email }
      });

      if (!client) {
        client = await tx.client.create({
          data: {
            companyName: lead.company,
            clientSpoc: lead.name,
            email: lead.email,
            phone: lead.phone,
            gstin: '27AABCT' + Math.floor(1000 + Math.random() * 9000) + 'A1Z' + Math.floor(1 + Math.random() * 9),
            address: 'Corporate Headquarters, Commercial District, Mumbai, MH',
            industry: 'Technology & Enterprise',
            portalAccessEnabled: true,
            accountManager: lead.assignedToName || user?.name || 'Ananya Roy',
            totalContractValue: contractValue,
            activeProjectsCount: 1,
            status: 'Active',
            onboardedDate: new Date().toISOString().split('T')[0]
          }
        });
      } else {
        client = await tx.client.update({
          where: { id: client.id },
          data: {
            totalContractValue: { increment: contractValue },
            activeProjectsCount: { increment: 1 }
          }
        });
      }

      // b. Create Project
      const targetDate = new Date();
      targetDate.setMonth(targetDate.getMonth() + 2);

      const project = await tx.project.create({
        data: {
          clientId: client.id,
          title: `${lead.company} Digital Delivery Engine`,
          clientName: lead.name,
          clientCompany: lead.company,
          clientEmail: lead.email,
          clientPhone: lead.phone,
          techStack: ['Next.js 15', 'Node.js', 'PostgreSQL', 'Socket.io', 'Redis'],
          budget: contractValue,
          invoicedAmount: advanceAmount,
          paidAmount: 0,
          health: 'On Track',
          status: 'Active',
          progress: 10,
          startDate: new Date().toISOString().split('T')[0],
          targetDate: targetDate.toISOString().split('T')[0],
          scopeSummary: lead.requirements || 'Full-cycle enterprise solution architecture and delivery',
          convertedFromLeadId: lead.id,
          finalInvoiceGenerated: false,
          milestones: {
            create: [
              {
                title: 'Phase 1: Architecture Blueprint, S3 Vault & Kickoff',
                amount: advanceAmount,
                status: 'In Progress',
                dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                completionPercent: 30
              },
              {
                title: 'Phase 2: Core Platform Engine & API Integrations',
                amount: Math.round(contractValue * 0.35),
                status: 'Pending',
                dueDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                completionPercent: 0
              },
              {
                title: 'Phase 3: Production UAT, Security Audit & Handover',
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
                title: 'Client technical onboarding session & architecture spec sign-off',
                priority: 'Urgent',
                status: 'In Progress',
                deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                estimatedHours: 16,
                actualHours: 4,
                assignedToName: 'Amitav Ghosh'
              },
              {
                title: 'Configure automated CI/CD pipeline and Docker container bridge',
                priority: 'High',
                status: 'Pending',
                deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                estimatedHours: 24,
                actualHours: 0,
                assignedToName: 'Sameer Sheikh'
              }
            ]
          }
        }
      });

      // c. Create Advance 40% Tax Invoice
      const invNum = `SMART/2026-27/${Math.floor(100 + Math.random() * 900)}`;
      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber: invNum,
          projectId: project.id,
          clientId: client.id,
          clientName: lead.name,
          clientCompany: lead.company,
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
          total: invoiceTotal,
          amountPaid: 0,
          balanceDue: invoiceTotal,
          status: 'Sent',
          items: {
            create: {
              description: `Initial 40% Advance Retainer — Project Kickoff: ${project.title}`,
              hsnSac: '998314',
              quantity: 1,
              unitPrice: advanceAmount,
              amount: advanceAmount
            }
          }
        }
      });

      // d. Create Dual-Channel Chat
      await tx.chatChannel.create({
        data: {
          projectId: project.id,
          name: `${lead.company} - Internal Engineering`,
          type: 'internal',
          isClientVisible: false
        }
      });

      await tx.chatChannel.create({
        data: {
          projectId: project.id,
          name: `${lead.company} - Client Deliverables & Sign-offs`,
          type: 'client',
          isClientVisible: true
        }
      });

      // e. Update Lead
      const updatedLead = await tx.lead.update({
        where: { id: lead.id },
        data: {
          stage: 'Won',
          isConverted: true,
          convertedClientId: client.id,
          convertedProjectId: project.id
        }
      });

      // f. Audit Log & Notification
      await tx.auditLog.create({
        data: {
          userName: user?.name || 'Sales Lead',
          action: 'CONVERT',
          entity: 'Lead',
          details: `1-Click Converted Won Lead "${lead.name} (${lead.company})" to Client #${client.id}, Project #${project.id}, and Advance Invoice #${invoice.invoiceNumber} (₹${invoiceTotal.toLocaleString('en-IN')})`,
          ipAddress: '127.0.0.1'
        }
      });

      await tx.notification.create({
        data: {
          title: 'Client Onboarded & Kickoff Generated',
          description: `Lead ${lead.company} converted to active project with advance invoice ${invNum}`,
          type: 'success',
          actionLabel: 'View Project',
          actionTargetTab: 'projects'
        }
      });

      return { client, project, invoice, lead: updatedLead };
    });

    return jsonSuccess(result, 201);
  } catch (error: any) {
    console.error('Error converting lead to project:', error);
    return jsonError(error.message, 500);
  }
}
