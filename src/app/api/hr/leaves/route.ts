import { Role } from '@prisma/client';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireRole, requireStaff, handleAuthError } from '@/lib/auth-guard';

export async function GET() {
  try {
    const viewer = await requireStaff();
    const leaves = await prisma.leaveRequest.findMany({
      where: viewer.role === Role.ADMIN || viewer.role === Role.HR ? undefined : { userId: viewer.id },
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
    return handleAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = await requireStaff();
    const targetUserId =
      (user.role === Role.ADMIN || user.role === Role.HR) && body.employeeId ? body.employeeId : user.id;
    if (!body.startDate || !body.endDate || !body.reason || !(Number(body.days) > 0)) {
      return jsonError('Dates, duration and reason are required.', 400);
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
    return handleAuthError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { leaveId, status, managerComment } = body;
    const user = await requireRole([Role.HR]);

    if (!leaveId || !['Approved', 'Rejected'].includes(status)) {
      return jsonError('leaveId and status (Approved | Rejected) are required', 400);
    }

    const existingLeave = await prisma.leaveRequest.findUnique({
      where: { id: leaveId },
      include: { user: { include: { employeeProfile: true } } }
    });

    if (!existingLeave) {
      return jsonError('Leave request not found', 404);
    }

    if (existingLeave.status !== 'Pending') {
      return jsonError('This leave request has already been reviewed.', 409);
    }
    if (existingLeave.userId === user.id && user.role !== Role.ADMIN) {
      return jsonError('You cannot review your own leave request.', 403);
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
    return handleAuthError(error);
  }
}
