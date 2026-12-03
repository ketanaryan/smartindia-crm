import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';
import { parsePackage } from '@/lib/packages';

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  try {
    await requireRole([Role.SALES]);
    const data = parsePackage(await request.json());
    if (!data) return jsonError('Name, description and a valid price (or blank) are required.', 400);
    return jsonSuccess(await prisma.servicePackage.update({ where: { id: (await params).id }, data }));
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    await requireRole([Role.SALES]);
    await prisma.servicePackage.delete({ where: { id: (await params).id } });
    return jsonSuccess({ deleted: true });
  } catch (error) {
    return handleAuthError(error);
  }
}
