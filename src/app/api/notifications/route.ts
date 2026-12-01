import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireAuth, handleAuthError } from '@/lib/auth-guard';

export async function GET() {
  try {
    await requireAuth();
    const notifications = await prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20
    });

    const formatted = notifications.map((n) => ({
      id: n.id,
      title: n.title,
      description: n.description,
      type: n.type as any,
      timestamp: n.createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      read: n.read,
      actionLabel: n.actionLabel || undefined,
      actionTargetTab: n.actionTargetTab || undefined
    }));

    return jsonSuccess(formatted);
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAuth();
    const body = await request.json();
    if (body.clearAll) {
      await prisma.notification.updateMany({
        data: { read: true }
      });
      return jsonSuccess({ cleared: true });
    }

    if (body.id) {
      await prisma.notification.update({
        where: { id: body.id },
        data: { read: true }
      });
      return jsonSuccess({ marked: true });
    }

    return jsonError('Invalid notification update request', 400);
  } catch (error: any) {
    return jsonError(error.message, 500);
  }
}
