import { Role } from '@prisma/client';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole([Role.ADMIN, Role.DEVELOPER]);
    const { id } = await params;
    const body = await request.json();

    if (!body.title || !body.dueDate) return jsonError('Milestone title and due date are required.', 400);

    const milestone = await prisma.milestone.create({
      data: {
        projectId: id,
        title: body.title,
        amount: Number(body.amount || 0),
        status: body.status || 'Pending',
        dueDate: body.dueDate,
        completionPercent: Number(body.completionPercent || 0)
      }
    });

    await prisma.auditLog.create({
      data: {
        userName: user?.name || 'Project Manager',
        action: 'CREATE',
        entity: 'Project',
        details: `Added milestone "${milestone.title}" (₹${milestone.amount.toLocaleString('en-IN')}) to project #${id}`,
        ipAddress: '127.0.0.1'
      }
    });

    return jsonSuccess(milestone, 201);
  } catch (error: any) {
    return handleAuthError(error);
  }
}
