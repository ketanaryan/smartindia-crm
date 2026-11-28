import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, getCurrentUser } from '@/lib/auth-guard';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; milestoneId: string }> }
) {
  try {
    const { id, milestoneId } = await params;
    const body = await request.json();
    const user = await getCurrentUser();

    const updateData: any = {};
    if (body.status) {
      updateData.status = body.status;
      if (body.status === 'Delivered' || body.status === 'Paid') {
        updateData.completionPercent = 100;
      }
    }
    if (body.completionPercent !== undefined) {
      updateData.completionPercent = Number(body.completionPercent);
    }

    const milestone = await prisma.milestone.update({
      where: { id: milestoneId },
      data: updateData
    });

    // Recalculate project progress based on average milestones completion
    const allMilestones = await prisma.milestone.findMany({
      where: { projectId: id }
    });

    if (allMilestones.length > 0) {
      const avgProgress = Math.round(
        allMilestones.reduce((acc, m) => acc + m.completionPercent, 0) / allMilestones.length
      );
      await prisma.project.update({
        where: { id },
        data: { progress: avgProgress }
      });
    }

    await prisma.auditLog.create({
      data: {
        userName: user?.name || 'Client Representative',
        action: 'UPDATE',
        entity: 'Project',
        details: `Milestone "${milestone.title}" updated to ${milestone.status} (Completion: ${milestone.completionPercent}%)`,
        ipAddress: '127.0.0.1'
      }
    });

    return jsonSuccess(milestone);
  } catch (error: any) {
    return jsonError(error.message, 500);
  }
}
