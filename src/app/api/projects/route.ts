import { Role } from '@prisma/client';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, requireRole, requireAuth, handleAuthError } from '@/lib/auth-guard';

export async function GET(request: Request) {
  try {
    const viewer = await requireAuth();
    const isClient = viewer.role === Role.CLIENT;
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const clientId = searchParams.get('clientId');

    const projects = await prisma.project.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(clientId ? { clientId } : {}),
        ...(isClient ? { client: { portalUserId: viewer.id } } : {})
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
      tasks: p.tasks.map((t) => (isClient
        // Clients follow progress only: no staff names, notes or hours.
        ? { id: t.id, projectId: t.projectId, title: t.title, status: t.status as any, deadline: t.deadline, assignedTo: '', priority: 'Medium' as any, estimatedHours: 0, actualHours: 0 }
        : {
        id: t.id,
        projectId: t.projectId,
        title: t.title,
        assignedTo: t.assignedToName || 'Unassigned',
        assignedToId: t.assignedToId || undefined,
        description: t.description || undefined,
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
    return handleAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole([Role.ADMIN, Role.DEVELOPER]);
    const body = await request.json();

    const project = await prisma.project.create({
      data: {
        clientId: body.clientId,
        title: body.title,
        clientName: body.clientName,
        clientCompany: body.clientCompany,
        clientEmail: body.clientEmail,
        clientPhone: body.clientPhone,
        techStack: body.techStack || [],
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
    return handleAuthError(error);
  }
}
