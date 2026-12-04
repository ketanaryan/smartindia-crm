import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';
import { signPasswordResetToken } from '@/lib/session';
import { emailUserCredentials, isEmailConfigured } from '@/lib/email';
import { clientIp } from '@/lib/rate-limit';

/**
 * Admin only: creates the client's portal login, connects it to their record and
 * returns a link for setting the password. Calling it again issues a fresh link.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireRole([Role.ADMIN]);
    const { id } = await params;
    const client = await prisma.client.findUnique({ where: { id }, include: { portalUser: true } });
    if (!client) return jsonError('Client not found.', 404);

    const email = client.email.trim().toLowerCase();
    let user = client.portalUser;
    if (!user) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonError('Add a valid email to this client first.', 400);
      const existing = await prisma.user.findUnique({ where: { email }, include: { clientAccount: true } });
      if (existing && (existing.role !== Role.CLIENT || existing.clientAccount)) {
        return jsonError(`${email} already belongs to another account.`, 409);
      }
      const password = existing ? '' : await bcrypt.hash(crypto.randomBytes(24).toString('base64url'), 12);
      user = await prisma.$transaction(async (tx) => {
        const account =
          existing ||
          (await tx.user.create({
            data: { email, password, name: client.clientSpoc, role: Role.CLIENT, department: 'Client', designation: 'Client Stakeholder', status: 'ACTIVE' },
          }));
        await tx.client.update({ where: { id }, data: { portalUserId: account.id, portalAccessEnabled: true, portalLoginUsername: account.email } });
        await tx.auditLog.create({
          data: { userName: admin.name, action: 'CREATE', entity: 'User', details: `Created portal login for ${client.companyName}`, ipAddress: clientIp(request) },
        });
        return account;
      });
    }
    if (!user.password) return jsonError('This account cannot be given a password link.', 409);

    const token = signPasswordResetToken(user.id, user.email, user.password, 60 * 60 * 24);
    const base = (process.env.NEXTAUTH_URL || new URL(request.url).origin).replace(/\/$/, '');
    emailUserCredentials({ userId: user.id, name: user.name, email: user.email, passwordHash: user.password, role: 'Client' });
    return jsonSuccess({ email: user.email, setupLink: `${base}/reset-password?token=${encodeURIComponent(token)}`, emailSent: isEmailConfigured() });
  } catch (error) {
    return handleAuthError(error);
  }
}
