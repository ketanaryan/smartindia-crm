import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';
import { emailUserCredentials, isEmailConfigured } from '@/lib/email';
import { passwordProblem } from '@/lib/password';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireRole([Role.ADMIN]);
    const { id } = await context.params;
    const body = await request.json();

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) {
      return jsonError('User not found', 404);
    }

    const updateData: any = {};
    if (body.newPassword) {
      const pw = String(body.newPassword);
      const problem = passwordProblem(pw);
      if (problem) return jsonError(problem, 400);
      updateData.password = await bcrypt.hash(pw, 12);
    }
    if (body.role && Object.values(Role).includes(body.role)) {
      updateData.role = body.role;
    }
    if (body.designation) {
      updateData.designation = String(body.designation).trim();
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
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
        action: 'UPDATE',
        entity: 'User',
        details: body.newPassword
          ? `Admin reset password for ${target.email}`
          : `Admin updated access for ${target.email}`,
        ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'admin-console',
      },
    });

    const emailSent = Boolean(body.newPassword) && isEmailConfigured();
    if (body.newPassword) {
      emailUserCredentials({
        userId: updated.id,
        name: updated.name,
        email: updated.email,
        passwordHash: updateData.password,
        role: String(updated.role),
        isReset: true,
      });
    }

    return jsonSuccess({ ...updated, emailSent });
  } catch (err: any) {
    return handleAuthError(err);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireRole([Role.ADMIN]);
    const { id } = await context.params;

    if (admin.id === id) {
      return jsonError('You cannot delete your own active Super Admin account.', 400);
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) {
      return jsonError('User not found', 404);
    }

    await prisma.user.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        userName: admin.name,
        action: 'DELETE',
        entity: 'User',
        details: `Admin removed user account ${target.email}`,
        ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'admin-console',
      },
    });

    return jsonSuccess({ deleted: true });
  } catch (err: any) {
    return handleAuthError(err);
  }
}
