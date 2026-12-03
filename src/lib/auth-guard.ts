import { Role } from '@prisma/client';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import prisma from '@/lib/prisma';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatar?: string;
  department?: string;
  designation?: string;
}

/** Every role except external client portal users. */
export const STAFF_ROLES: Role[] = [Role.ADMIN, Role.HR, Role.SALES, Role.DEVELOPER, Role.FINANCE];

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const verified = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!verified) return null;

  // Re-read the account so deleted, disabled or re-roled users lose access immediately.
  const user = await prisma.user.findUnique({ where: { id: verified.id } });
  if (!user || user.status !== 'ACTIVE') return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    avatar: user.avatar || undefined,
    department: user.department || undefined,
    designation: user.designation || undefined,
  };
}

export async function requireAuth(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  return user;
}

export async function requireRole(allowedRoles: Role[]): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (user.role !== Role.ADMIN && !allowedRoles.includes(user.role)) {
    throw new Error('FORBIDDEN_ROLE');
  }
  return user;
}

export function requireStaff() {
  return requireRole(STAFF_ROLES);
}

/** Throws unless the project exists and, for client users, belongs to them. */
export async function assertProjectAccess(user: AuthenticatedUser, projectId: string) {
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      ...(user.role === Role.CLIENT ? { client: { portalUserId: user.id } } : {}),
    },
    select: { id: true },
  });
  if (!project) throw new Error('FORBIDDEN_PROJECT');
}

export function handleAuthError(error: any) {
  const msg = String(error?.message || '');
  if (msg === 'UNAUTHORIZED') {
    return jsonError('Authentication required. Please sign in.', 401);
  }
  if (msg.startsWith('FORBIDDEN')) {
    return jsonError('You do not have permission to perform this action.', 403);
  }
  if (error?.code === 'P2002') return jsonError('A record with these details already exists.', 409);
  if (error?.code === 'P2025') return jsonError('Record not found.', 404);
  if (error?.code === 'P2003') return jsonError('This record references something that does not exist.', 400);

  console.error('API error:', error);
  return jsonError(
    process.env.NODE_ENV === 'production' ? 'Internal server error' : msg || 'Internal server error',
    500
  );
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

export function jsonSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}
