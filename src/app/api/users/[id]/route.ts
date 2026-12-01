import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';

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
      if (pw.length < 6) {
        return jsonError('Password must be at least 6 characters', 400);
      }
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

    return jsonSuccess(updated);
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
