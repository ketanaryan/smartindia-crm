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

    const task = await prisma.task.create({
      data: {
        projectId: id,
        title: body.title,
        description: body.description,
        assignedToId: body.assignedToId,
        assignedToName: body.assignedToName || body.assignedTo || 'Unassigned',
        assignedAvatar: body.assignedAvatar,
        priority: body.priority || 'Medium',
        status: body.status || 'Pending',
        deadline: body.deadline,
        estimatedHours: Number(body.estimatedHours || 8),
        actualHours: Number(body.actualHours || 0)
      }
    });

    await prisma.auditLog.create({
      data: {
        userName: user?.name || 'Project Manager',
        action: 'CREATE',
        entity: 'Task',
        details: `Added task "${task.title}" to project #${id}`,
        ipAddress: '127.0.0.1'
      }
    });

    return jsonSuccess(task, 201);
  } catch (error: any) {
    return jsonError(error.message, 500);
  }
}
