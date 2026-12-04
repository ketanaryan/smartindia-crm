import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';
import { emailUserCredentials, isEmailConfigured } from '@/lib/email';
import { passwordProblem } from '@/lib/password';

function mapDisplayRoleToPrismaRole(roleInput: string): { role: Role; defaultDesignation: string } {
  switch (roleInput) {
    case 'Super Admin':
    case 'ADMIN':
      return { role: Role.ADMIN, defaultDesignation: 'Super Admin' };
    case 'Sales Lead':
    case 'SALES':
      return { role: Role.SALES, defaultDesignation: 'Sales Lead' };
    case 'Project Manager':
      return { role: Role.DEVELOPER, defaultDesignation: 'Lead Technical PM' };
    case 'Developer':
    case 'DEVELOPER':
      return { role: Role.DEVELOPER, defaultDesignation: 'Software Engineer' };
    case 'HR Manager':
    case 'HR':
      return { role: Role.HR, defaultDesignation: 'HR Manager' };
    case 'Finance Officer':
    case 'FINANCE':
      return { role: Role.FINANCE, defaultDesignation: 'Finance Officer' };
    case 'Client':
    case 'CLIENT':
      return { role: Role.CLIENT, defaultDesignation: 'Client Stakeholder' };
    default:
      return { role: Role.SALES, defaultDesignation: 'Team Member' };
  }
}

export async function GET() {
  try {
    await requireRole([Role.ADMIN]);

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        designation: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return jsonSuccess(users);
  } catch (err: any) {
    return handleAuthError(err);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireRole([Role.ADMIN]);
    const body = await request.json();

    const name = String(body.name || '').trim();
    const email = String(body.email || '').toLowerCase().trim();
    const password = String(body.password || '');
    const department = String(body.department || 'Operations').trim();

    if (!name || !email) return jsonError('Name and a valid email are required.', 400);
    const problem = passwordProblem(password);
    if (problem) return jsonError(problem, 400);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return jsonError(`A user with email ${email} already exists.`, 409);
    }

    const { role, defaultDesignation } = mapDisplayRoleToPrismaRole(String(body.role || 'Sales Lead'));
    const designation = String(body.designation || defaultDesignation).trim();
    const hashedPassword = await bcrypt.hash(password, 12);

    const created = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        department,
        designation,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        designation: true,
        createdAt: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        userName: admin.name,
        action: 'CREATE',
        entity: 'User',
        details: `Admin provisioned new account ${email} (${role})`,
        ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'admin-console',
      },
    });

    emailUserCredentials({
      userId: created.id,
      name,
      email,
      passwordHash: hashedPassword,
      role: String(body.role || role),
      isReset: false,
    });

    return jsonSuccess({ ...created, emailSent: isEmailConfigured() }, 201);
  } catch (err: any) {
    return handleAuthError(err);
  }
}
