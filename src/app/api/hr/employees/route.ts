import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireRole, requireStaff, handleAuthError } from '@/lib/auth-guard';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Role } from '@prisma/client';

export async function GET() {
  try {
    const viewer = await requireStaff();
    const canSeePan = viewer.role === Role.ADMIN || viewer.role === Role.HR;
    const users = await prisma.user.findMany({
      where: { role: { not: 'CLIENT' } },
      include: {
        employeeProfile: true
      },
      orderBy: { createdAt: 'asc' }
    });

    const employees = users.map((u) => {
      const prof = u.employeeProfile;
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone || '',
        department: u.department || 'Engineering',
        designation: u.designation || 'Staff Specialist',
        avatar: u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        reportingManager: '',
        joinDate: prof?.joinDate || u.createdAt.toISOString().split('T')[0],
        status: prof?.status || 'Active',
        panNumber: canSeePan || viewer.id === u.id ? prof?.panNumber || '' : '',
        leaves: {
          casualRemaining: (prof?.casualLeaveTotal || 12) - (prof?.casualLeaveUsed || 0),
          casualTotal: prof?.casualLeaveTotal || 12,
          sickRemaining: (prof?.sickLeaveTotal || 8) - (prof?.sickLeaveUsed || 0),
          sickTotal: prof?.sickLeaveTotal || 8,
          earnedRemaining: (prof?.earnedLeaveTotal || 15) - (prof?.earnedLeaveUsed || 0),
          earnedTotal: prof?.earnedLeaveTotal || 15
        }
      };
    });

    return jsonSuccess(employees);
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    const adminUser = await requireRole([Role.HR]);
    const body = await request.json();

    if (!body.name || !body.email) return jsonError('Name and email are required.', 400);
    const temporaryPassword = crypto.randomBytes(9).toString('base64url');
    const hashedPassword = await bcrypt.hash(temporaryPassword, 12);

    // Map department to role
    let role: Role = Role.DEVELOPER;
    if (body.department === 'Sales') role = Role.SALES;
    else if (body.department === 'HR') role = Role.HR;
    else if (body.department === 'Finance') role = Role.FINANCE;

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: String(body.email).toLowerCase().trim(),
        phone: body.phone,
        password: hashedPassword,
        department: body.department,
        designation: body.designation,
        role,
        avatar: body.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
        employeeProfile: {
          create: {
            panNumber: body.panNumber || null,
            joinDate: body.joinDate || new Date().toISOString().split('T')[0],
            status: body.status || 'Active',
            casualLeaveTotal: 12,
            casualLeaveUsed: 0,
            sickLeaveTotal: 8,
            sickLeaveUsed: 0,
            earnedLeaveTotal: 15,
            earnedLeaveUsed: 0
          }
        }
      },
      include: {
        employeeProfile: true
      }
    });

    await prisma.auditLog.create({
      data: {
        userName: adminUser.name,
        action: 'CREATE',
        entity: 'Leave',
        details: `Onboarded employee ${user.name} into ${user.department} department`,
        ipAddress: '127.0.0.1'
      }
    });

    return jsonSuccess({ id: user.id, email: user.email, name: user.name, temporaryPassword }, 201);
  } catch (error: any) {
    return handleAuthError(error);
  }
}
