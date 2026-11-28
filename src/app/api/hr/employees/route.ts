import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, getCurrentUser } from '@/lib/auth-guard';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';

export async function GET() {
  try {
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
        phone: u.phone || '+91 98200 00000',
        department: u.department || 'Engineering',
        designation: u.designation || 'Staff Specialist',
        avatar: u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        reportingManager: 'Vikramaditya Sharma',
        joinDate: prof?.joinDate || '2024-01-01',
        status: prof?.status || 'Active',
        panNumber: prof?.panNumber || 'ABCDE1234F',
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
    return jsonError(error.message, 500);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const adminUser = await getCurrentUser();

    const hashedPassword = await bcrypt.hash('Password@123', 12);

    // Map department to role
    let role: Role = Role.DEVELOPER;
    if (body.department === 'Sales') role = Role.SALES;
    else if (body.department === 'HR') role = Role.HR;
    else if (body.department === 'Finance') role = Role.FINANCE;

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        phone: body.phone,
        password: hashedPassword,
        department: body.department,
        designation: body.designation,
        role,
        avatar: body.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
        employeeProfile: {
          create: {
            panNumber: body.panNumber || 'ABCDE1234F',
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
        userName: adminUser?.name || 'HR Manager',
        action: 'CREATE',
        entity: 'Leave',
        details: `Onboarded employee ${user.name} into ${user.department} department`,
        ipAddress: '127.0.0.1'
      }
    });

    return jsonSuccess(user, 201);
  } catch (error: any) {
    return jsonError(error.message, 500);
  }
}
