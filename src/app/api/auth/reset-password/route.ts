import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { verifyPasswordResetToken } from '@/lib/session';
import { clientIp } from '@/lib/rate-limit';
import { passwordProblem } from '@/lib/password';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const token = String(body.token || '');
    const newPassword = String(body.newPassword || '');

    const problem = token ? passwordProblem(newPassword) : 'A reset token is required.';
    if (problem) {
      return NextResponse.json(
        { success: false, error: problem },
        { status: 400 }
      );
    }

    const payload = verifyPasswordResetToken(token);
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'This reset link is invalid or has expired. Please request a new one.' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { id: payload.uid } });
    if (!user || !user.password || user.password.slice(0, 12) !== payload.hp) {
      return NextResponse.json(
        { success: false, error: 'This reset link has already been used or is no longer valid.' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    await prisma.auditLog.create({
      data: {
        userName: user.name,
        action: 'UPDATE',
        entity: 'User',
        details: `Self-serve password reset completed for ${user.email}`,
        ipAddress: clientIp(request),
      },
    });

    return NextResponse.json({ success: true, message: 'Password updated. You can now sign in.' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Reset failed' }, { status: 500 });
  }
}
