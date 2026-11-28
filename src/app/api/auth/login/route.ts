import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
      include: { clientAccount: true }
    });

    if (!user || !user.password) {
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

    // Map Prisma Role to Frontend Display Role
    let displayRole: string = 'Super Admin';
    if (user.role === Role.ADMIN) displayRole = 'Super Admin';
    else if (user.role === Role.SALES) displayRole = 'Sales Lead';
    else if (user.role === Role.HR) displayRole = 'HR Manager';
    else if (user.role === Role.FINANCE) displayRole = 'Finance Officer';
    else if (user.role === Role.CLIENT) displayRole = 'Client';
    else if (user.role === Role.DEVELOPER) {
      displayRole = (user.designation?.toLowerCase().includes('pm') || user.designation?.toLowerCase().includes('lead'))
        ? 'Project Manager'
        : 'Developer';
    }

    // Immutable Audit Log entry for secure login
    await prisma.auditLog.create({
      data: {
        userName: user.name,
        userAvatar: user.avatar || undefined,
        action: 'UPDATE',
        entity: 'User',
        details: `Successful authenticated login for ${user.name} (${displayRole})`,
        ipAddress: '103.21.124.89'
      }
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: displayRole,
        department: user.department || 'General',
        designation: user.designation || displayRole,
        avatar: user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        clientId: user.clientAccount?.id || undefined
      }
    });
  } catch (err: any) {
    console.error('Login error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
