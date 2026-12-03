import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { signPasswordResetToken } from '@/lib/session';
import { emailPasswordReset, isEmailConfigured } from '@/lib/email';
import { clientIp, rateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    if (!rateLimit(`forgot:${ip}`, 5, 15 * 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: 'Too many reset requests. Please try again in a few minutes.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const email = String(body.email || '').toLowerCase().trim();
    if (!email) {
      return NextResponse.json({ success: false, error: 'Please enter your work email.' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (user && user.password) {
      const token = signPasswordResetToken(user.id, user.email, user.password);
      const baseUrl = (process.env.NEXTAUTH_URL || new URL(request.url).origin).replace(/\/$/, '');
      const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(token)}`;
      emailPasswordReset({ name: user.name, email: user.email, resetUrl });
    }

    return NextResponse.json({
      success: true,
      emailConfigured: isEmailConfigured(),
      message: isEmailConfigured()
        ? 'If an account exists for that email, a password reset link has been sent (valid for 15 minutes).'
        : 'Email delivery is not configured yet (set RESEND_API_KEY and EMAIL_FROM). Ask your Super Admin to reset your password.',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Request failed' }, { status: 500 });
  }
}
