import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { SESSION_COOKIE_NAME, signSessionToken } from '@/lib/session';
import { clientIp as getClientIp, rateLimit } from '@/lib/rate-limit';
import { displayRoleFor } from '@/lib/roles';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!rateLimit(`login:${ip}`, 20, 15 * 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: 'Too many sign-in attempts. Try again in a few minutes.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { email, password, rememberMe } = body;

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).toLowerCase().trim();
    if (!rateLimit(`login:${ip}:${cleanEmail}`, 8, 15 * 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: 'Too many sign-in attempts. Try again in a few minutes.' },
        { status: 429 }
      );
    }
    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
      include: { clientAccount: true }
    });

    if (!user || !user.password || user.status !== 'ACTIVE') {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const displayRole = displayRoleFor(user.role, user.designation);

    // Immutable Audit Log entry for secure login
    await prisma.auditLog.create({
      data: {
        userName: user.name,
        userAvatar: user.avatar || undefined,
        action: 'UPDATE',
        entity: 'User',
        details: `Successful authenticated login for ${user.name} (${displayRole})`,
        ipAddress: ip
      }
    });

    const ttlSeconds = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24;
    const token = signSessionToken(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department || undefined,
        designation: user.designation || undefined,
      },
      ttlSeconds
    );

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: displayRole,
        department: user.department || 'General',
        designation: user.designation || displayRole,
        avatar: user.avatar || '',
        clientId: user.clientAccount?.id || undefined
      }
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: ttlSeconds,
      secure: process.env.NODE_ENV === 'production',
    });

    return response;
  } catch (err: any) {
    console.error('Login error:', err);
    return NextResponse.json({ success: false, error: 'Sign-in is temporarily unavailable.' }, { status: 500 });
  }
}
