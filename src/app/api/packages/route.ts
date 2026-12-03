import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireRole, requireStaff, handleAuthError } from '@/lib/auth-guard';
import { parsePackage } from '@/lib/packages';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireStaff();
    return jsonSuccess(await prisma.servicePackage.findMany({ orderBy: { name: 'asc' } }));
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireRole([Role.SALES]);
    const data = parsePackage(await request.json());
    if (!data) return jsonError('Name, description and a valid price (or blank) are required.', 400);
    return jsonSuccess(await prisma.servicePackage.create({ data }), 201);
  } catch (error) {
    return handleAuthError(error);
  }
}
