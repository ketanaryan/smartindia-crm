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
    return jsonError(error.message, 500);
  }
}
