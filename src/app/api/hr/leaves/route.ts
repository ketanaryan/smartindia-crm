import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, getCurrentUser } from '@/lib/auth-guard';

export async function GET() {
  try {
    const leaves = await prisma.leaveRequest.findMany({
      include: { user: true },
      orderBy: { appliedOn: 'desc' }
    });

    const formatted = leaves.map((l) => ({
      id: l.id,
      employeeId: l.userId,
      employeeName: l.user.name,
      type: l.type as any,
      startDate: l.startDate,
      endDate: l.endDate,
      days: l.days,
      reason: l.reason,
      status: l.status as any,
      appliedOn: l.appliedOn.toISOString().split('T')[0],
      managerComment: l.managerComment || undefined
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
    const targetUserId = body.employeeId || user?.id;

    if (!targetUserId) {
      return jsonError('Employee ID required for leave request', 400);
    }

    const leave = await prisma.leaveRequest.create({
      data: {
        userId: targetUserId,
        type: body.type || 'Casual Leave',
        startDate: body.startDate,
        endDate: body.endDate,
        days: Number(body.days || 1),
        reason: body.reason,
        status: 'Pending'
      },
      include: { user: true }
    });

    await prisma.notification.create({
      data: {
        title: 'New Leave Application',
        description: `${leave.user.name} applied for ${leave.days} day(s) ${leave.type}: "${leave.reason}"`,
        type: 'info',
        actionLabel: 'Review Leaves',
        actionTargetTab: 'hr'
      }
    });

    return jsonSuccess(leave, 201);
  } catch (error: any) {
    return jsonError(error.message, 500);
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { leaveId, status, managerComment } = body;
    const user = await getCurrentUser();

    if (!leaveId || !status) {
      return jsonError('leaveId and status (Approved | Rejected) are required', 400);
    }

    const existingLeave = await prisma.leaveRequest.findUnique({
      where: { id: leaveId },
      include: { user: { include: { employeeProfile: true } } }
    });

    if (!existingLeave) {
      return jsonError('Leave request not found', 404);
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Update leave request status
      const updatedLeave = await tx.leaveRequest.update({
        where: { id: leaveId },
        data: {
          status,
          managerComment,
          reviewedById: user?.id,
          reviewedAt: new Date()
        }
      });

      // 2. If Approved, atomically deduct balance from employee profile
      if (status === 'Approved' && existingLeave.user.employeeProfile) {
        const updateField: any = {};
        if (existingLeave.type.includes('Casual')) {
          updateField.casualLeaveUsed = { increment: existingLeave.days };
        } else if (existingLeave.type.includes('Sick')) {
          updateField.sickLeaveUsed = { increment: existingLeave.days };
        } else if (existingLeave.type.includes('Earned')) {
          updateField.earnedLeaveUsed = { increment: existingLeave.days };
        }

        if (Object.keys(updateField).length > 0) {
          await tx.employeeProfile.update({
            where: { id: existingLeave.user.employeeProfile.id },
            data: updateField
          });
        }
      }

      await tx.auditLog.create({
        data: {
          userName: user?.name || 'HR Manager',
          action: 'STATUS_CHANGE',
          entity: 'Leave',
          details: `Leave request for ${existingLeave.user.name} was ${status} (${existingLeave.days} days ${existingLeave.type})`,
          ipAddress: '127.0.0.1'
        }
      });

      return updatedLeave;
    });

    return jsonSuccess(result);
  } catch (error: any) {
    return jsonError(error.message, 500);
  }
}
