import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, getCurrentUser } from '@/lib/auth-guard';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; taskId: string }> }
) {
  try {
    const { id, taskId } = await params;
    const body = await request.json();
    const user = await getCurrentUser();

    const updateData: any = {};
    if (body.status) updateData.status = body.status;
    if (body.priority) updateData.priority = body.priority;
    if (body.deadline) updateData.deadline = body.deadline;
    if (body.actualHours !== undefined) updateData.actualHours = Number(body.actualHours);
    if (body.incrementHours) {
      updateData.actualHours = { increment: Number(body.incrementHours) };
    }

    const task = await prisma.task.update({
      where: { id: taskId },
      data: updateData
    });

    await prisma.auditLog.create({
      data: {
        userName: user?.name || 'Developer',
        action: 'UPDATE',
        entity: 'Task',
        details: `Updated task "${task.title}": ${JSON.stringify(body)}`,
        ipAddress: '127.0.0.1'
      }
    });

    return jsonSuccess(task);
  } catch (error: any) {
    return jsonError(error.message, 500);
  }
}
