import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, getCurrentUser } from '@/lib/auth-guard';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const clientId = searchParams.get('clientId');

    const projects = await prisma.project.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(clientId ? { clientId } : {})
      },
      include: {
        client: true,
        tasks: { orderBy: { createdAt: 'desc' } },
        milestones: { orderBy: { dueDate: 'asc' } },
        invoices: true
      },
      orderBy: { updatedAt: 'desc' }
    });

    const formatted = projects.map((p) => ({
      id: p.id,
      title: p.title,
      clientName: p.clientName,
      clientCompany: p.clientCompany,
      clientEmail: p.clientEmail,
      clientPhone: p.clientPhone,
      techStack: p.techStack,
      budget: p.budget,
      invoicedAmount: p.invoicedAmount,
      paidAmount: p.paidAmount,
      health: p.health as any,
      status: p.status as any,
      progress: p.progress,
      startDate: p.startDate,
      targetDate: p.targetDate,
      scopeSummary: p.scopeSummary,
      convertedFromLeadId: p.convertedFromLeadId || undefined,
      milestones: p.milestones.map((m) => ({
        id: m.id,
        title: m.title,
        amount: m.amount,
        status: m.status as any,
        dueDate: m.dueDate,
        completionPercent: m.completionPercent
      })),
      tasks: p.tasks.map((t) => ({
        id: t.id,
        projectId: t.projectId,
        title: t.title,
        assignedTo: t.assignedToName || 'Unassigned',
        assignedAvatar: t.assignedAvatar || undefined,
        priority: t.priority as any,
        status: t.status as any,
        deadline: t.deadline,
        estimatedHours: t.estimatedHours,
        actualHours: t.actualHours
      }))
    }));

    return jsonSuccess(formatted);
  } catch (error: any) {
    return jsonError(error.message, 500);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = await getCurrentUser();

    const project = await prisma.project.create({
      data: {
        clientId: body.clientId,
        title: body.title,
        clientName: body.clientName,
        clientCompany: body.clientCompany,
        clientEmail: body.clientEmail,
        clientPhone: body.clientPhone,
        techStack: body.techStack || ['Next.js 15', 'Node.js', 'PostgreSQL'],
        budget: Number(body.budget || 0),
        invoicedAmount: Number(body.invoicedAmount || 0),
        paidAmount: Number(body.paidAmount || 0),
        health: body.health || 'On Track',
        status: body.status || 'Active',
        progress: Number(body.progress || 0),
        startDate: body.startDate || new Date().toISOString().split('T')[0],
        targetDate: body.targetDate,
        scopeSummary: body.scopeSummary || ''
      },
      include: {
        tasks: true,
        milestones: true
      }
    });

    await prisma.auditLog.create({
      data: {
        userName: user?.name || 'Project Manager',
        action: 'CREATE',
        entity: 'Project',
        details: `Created new project "${project.title}" for ${project.clientCompany} with budget ₹${project.budget.toLocaleString('en-IN')}`,
        ipAddress: '127.0.0.1'
      }
    });

    return jsonSuccess(project, 201);
  } catch (error: any) {
    return jsonError(error.message, 500);
  }
}
