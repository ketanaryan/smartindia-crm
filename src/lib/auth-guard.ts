import { auth } from '@/auth';
import { Role } from '@prisma/client';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  department?: string;
  designation?: string;
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  try {
    const cookieStore = await cookies();
    const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const verified = verifySessionToken(rawCookie);
    if (verified) {
      return {
        id: verified.id,
        email: verified.email,
        name: verified.name,
        role: verified.role,
        department: verified.department,
        designation: verified.designation,
      };
    }

    const session = await auth();
    if (!session || !session.user) return null;
    return session.user as unknown as AuthenticatedUser;
  } catch {
    return null;
  }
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

export function handleAuthError(error: any) {
  const msg = String(error?.message || 'Internal Server Error');
  if (msg === 'UNAUTHORIZED') {
    return jsonError('Authentication required. Please sign in.', 401);
  }
  if (msg.startsWith('FORBIDDEN')) {
    return jsonError('You do not have permission to perform this action.', 403);
  }
  return jsonError(msg, 500);
}

/**
 * Ensures CLIENT users can only access their own linked Client profile / project data.
 */
export async function assertClientAccess(targetClientId: string): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (user.role === Role.ADMIN) return user;
  
  if (user.role === Role.CLIENT) {
    const prisma = (await import('@/lib/prisma')).default;
    const client = await prisma.client.findFirst({
      where: {
        id: targetClientId,
        portalUserId: user.id,
      },
    });

    if (!client) {
      throw new Error('FORBIDDEN_CLIENT_ACCESS: Client is not authorized to access this record');
    }
  }

  return user;
}

/**
 * Guard for Dual-Channel Messaging:
 * Strictly blocks CLIENT users from querying or posting to internal channels (isClientVisible = false).
 */
export function assertChatAccess(user: AuthenticatedUser, isClientVisible: boolean): boolean {
  if (user.role === Role.CLIENT && !isClientVisible) {
    return false;
  }
  return true;
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

export function jsonSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}
