import { getCurrentUser, handleAuthError } from '@/lib/auth-guard';
import { displayRoleFor } from '@/lib/roles';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    const role = displayRoleFor(user.role, user.designation);
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
        avatar: user.avatar || '',
        department: user.department || 'General',
        designation: user.designation || role,
      },
    });
  } catch (error) {
    return handleAuthError(error);
  }
}
