import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError } from '@/lib/auth-guard';

export async function GET() {
  try {
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    const formatted = logs.map((l) => ({
      id: l.id,
      timestamp: l.createdAt.toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'medium' }),
      user: l.userName,
      userAvatar: l.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      action: l.action as any,
      entity: l.entity as any,
      details: l.details,
      ipAddress: l.ipAddress
    }));

    return jsonSuccess(formatted);
  } catch (error: any) {
    return jsonError(error.message, 500);
  }
}
