import { auth } from '@/auth';
import { Role } from '@prisma/client';
import { NextResponse } from 'next/server';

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
    const session = await auth();
    if (!session || !session.user) return null;
    return session.user as unknown as AuthenticatedUser;
  } catch (err) {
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

/**
 * Ensures CLIENT users can only access their own linked Client profile / project data.
 */
export async function assertClientAccess(targetClientId: string): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (user.role === Role.ADMIN) return user;
  
  if (user.role === Role.CLIENT) {
    // Import prisma dynamically or directly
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
