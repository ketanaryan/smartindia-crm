import { Role } from '@prisma/client';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { clientIp } from '@/lib/rate-limit';
import { localDate } from '@/lib/dates';
import { jsonSuccess, jsonError, requireStaff, handleAuthError } from '@/lib/auth-guard';

export async function GET(request: Request) {
  try {
    const viewer = await requireStaff();
    const seesAll = viewer.role === Role.ADMIN || viewer.role === Role.HR;
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || localDate();

    const logs = await prisma.attendanceLog.findMany({
      where: { date, ...(seesAll ? {} : { userId: viewer.id }) },
      include: { user: true },
      orderBy: { checkIn: 'desc' }
    });

    const formatted = logs.map((l) => ({
      id: l.id,
      employeeId: l.userId,
      employeeName: l.user.name,
      date: l.date,
      checkIn: l.checkIn.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      checkOut: l.checkOut ? l.checkOut.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : undefined,
      workingHours: l.workingHours,
      ipAddress: l.ipAddress,
      exception: l.exception || 'On Time'
    }));

    return jsonSuccess(formatted);
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const user = await requireStaff();
    const targetUserId =
      (user.role === Role.ADMIN || user.role === Role.HR) && body.userId ? body.userId : user.id;

    const today = localDate();
    const now = new Date();

    // Check existing log for today
    const existingLog = await prisma.attendanceLog.findUnique({
      where: {
        userId_date: {
          userId: targetUserId,
          date: today
        }
      }
    });

    if (!existingLog) {
      // PUNCH IN:
      // Calculate exception: Shift starts at 09:00 AM. 15+ min late -> Late Arrival
      const shiftStart = new Date();
      shiftStart.setHours(9, 15, 0, 0);
      const isLate = now.getTime() > shiftStart.getTime();

      const newLog = await prisma.attendanceLog.create({
        data: {
          userId: targetUserId,
          date: today,
          checkIn: now,
          workingHours: 0,
          ipAddress: clientIp(request),
          exception: isLate ? 'Late Arrival' : 'On Time'
        },
        include: { user: true }
      });

      return jsonSuccess({
        action: 'CHECKED_IN',
        log: {
          id: newLog.id,
          employeeId: newLog.userId,
          employeeName: newLog.user.name,
          date: newLog.date,
          checkIn: newLog.checkIn.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          workingHours: newLog.workingHours,
          exception: newLog.exception
        }
      });
    } else {
      if (existingLog.checkOut) {
        return jsonError('You have already checked out today.', 409);
      }
      // PUNCH OUT:
      // Calculate working hours between checkIn and now
      const checkInTime = existingLog.checkIn.getTime();
      const checkOutTime = now.getTime();
      const diffHours = Math.round(((checkOutTime - checkInTime) / (1000 * 60 * 60)) * 10) / 10;

      let exception = existingLog.exception;
      if (diffHours < 4.5) {
        exception = 'Half-Day';
      }

      const updatedLog = await prisma.attendanceLog.update({
        where: { id: existingLog.id },
        data: {
          checkOut: now,
          workingHours: diffHours,
          exception
        },
        include: { user: true }
      });

      return jsonSuccess({
        action: 'CHECKED_OUT',
        log: {
          id: updatedLog.id,
          employeeId: updatedLog.userId,
          employeeName: updatedLog.user.name,
          date: updatedLog.date,
          checkIn: updatedLog.checkIn.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          checkOut: updatedLog.checkOut?.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          workingHours: updatedLog.workingHours,
          exception: updatedLog.exception
        }
      });
    }
  } catch (error: any) {
    return handleAuthError(error);
  }
}
