import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { displayRoleFor } from '@/lib/roles';
import { jsonSuccess, jsonError, requireAuth, handleAuthError, assertProjectAccess } from '@/lib/auth-guard';
import { emitRealtimeEvent } from '@/lib/realtime';
import { Role } from '@prisma/client';

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const channelType = searchParams.get('channel') || 'all'; // 'internal' | 'client' | 'all'

    // STRICT RBAC ISOLATION:
    // If the requesting user is a CLIENT, they are NEVER allowed to read internal channels!
    const isClientUser = user?.role === Role.CLIENT;

    // Fetch matching channels
    const channels = await prisma.chatChannel.findMany({
      where: {
        ...(projectId ? { projectId } : {}),
        ...(isClientUser
          ? { isClientVisible: true, project: { client: { portalUserId: user.id } } } 
          : channelType === 'all' 
            ? {} 
            : { isClientVisible: channelType === 'client' })
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    // If channel exists, return its messages
    const messages = channels.flatMap((c) =>
      c.messages.map((m) => ({
        id: m.id,
        channel: c.isClientVisible ? 'client' : 'internal',
        projectId: c.projectId || undefined,
        senderName: m.senderName,
        senderAvatar: m.senderAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        senderRole: m.senderRole,
        content: m.content,
        timestamp: m.createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        attachment: m.attachmentName
          ? {
              name: m.attachmentName,
              size: m.attachmentSize || '1.2 MB',
              type: (m.attachmentType as any) || 'pdf',
              url: m.attachmentUrl || '#'
            }
          : undefined
      }))
    );

    return jsonSuccess({ channels, messages });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const isClientUser = user.role === Role.CLIENT;

    const channelType = body.channel || 'internal'; // 'internal' | 'client'

    // STRICT RBAC: Client cannot post to internal channels
    if (isClientUser && channelType !== 'client') {
      return jsonError('Unauthorized: Client users cannot access or post to internal team channels', 403);
    }

    const isClientVisible = channelType === 'client';
    const content = String(body.content || '').trim();
    if (!content || content.length > 4000) return jsonError('Message must be between 1 and 4000 characters.', 400);
    if (!body.projectId) return jsonError('Select a project before sending a message.', 400);
    await assertProjectAccess(user, body.projectId);

    // Find or create channel
    let channel = await prisma.chatChannel.findFirst({
      where: {
        ...(body.projectId ? { projectId: body.projectId } : {}),
        isClientVisible
      }
    });

    if (!channel) {
      channel = await prisma.chatChannel.create({
        data: {
          projectId: body.projectId || null,
          name: isClientVisible ? 'Client Project Channel' : 'Internal Team Channel',
          type: channelType,
          isClientVisible
        }
      });
    }

    const message = await prisma.message.create({
      data: {
        channelId: channel.id,
        senderId: user?.id || null,
        senderName: user.name,
        senderRole: displayRoleFor(user.role, user.designation),
        senderAvatar: user.avatar || null,
        content,
        attachmentName: body.attachment?.name || null,
        attachmentSize: body.attachment?.size || null,
        attachmentType: body.attachment?.type || null,
        attachmentUrl: body.attachment?.url || null
      }
    });

    const formattedMessage = {
      id: message.id,
      channel: (isClientVisible ? 'client' : 'internal') as 'client' | 'internal',
      projectId: channel.projectId || undefined,
      senderName: message.senderName,
      senderAvatar: message.senderAvatar,
      senderRole: message.senderRole,
      content: message.content,
      timestamp: message.createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      attachment: message.attachmentName
        ? {
            name: message.attachmentName,
            size: message.attachmentSize || '1.0 MB',
            type: (message.attachmentType as any) || 'pdf',
            url: message.attachmentUrl || '#'
          }
        : undefined
    };

    emitRealtimeEvent({
      type: 'chat.message',
      isClientVisible,
      projectId: channel.projectId || undefined,
      message: formattedMessage,
    });

    return jsonSuccess(formattedMessage, 201);
  } catch (error: any) {
    return handleAuthError(error);
  }
}
