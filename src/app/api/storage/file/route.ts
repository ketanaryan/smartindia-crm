import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { requireAuth, jsonError, handleAuthError } from '@/lib/auth-guard';
import { fileUrl, isOwnKey } from '@/lib/attachments';
import { canUseClientChat } from '@/lib/roles';
import { readStoredFile } from '@/lib/storage';

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');
    if (!key) return jsonError('Missing file key', 400);

    // Clients may open their own uploads and files shared in their own project's client channel.
    if (user.role === Role.CLIENT && !isOwnKey(key, user.id)) {
      const shared = await prisma.message.findFirst({
        where: { attachmentUrl: fileUrl(key), channel: { isClientVisible: true, project: { client: { portalUserId: user.id } } } },
        select: { id: true },
      });
      if (!shared) return jsonError('File not found', 404);
    }

    // Files from client chats stay with the people who can read those chats.
    if (!canUseClientChat(user) && !isOwnKey(key, user.id)) {
      const inClientChat = await prisma.message.findFirst({ where: { attachmentUrl: fileUrl(key), channel: { isClientVisible: true } }, select: { id: true } });
      if (inClientChat) return jsonError('File not found', 404);
    }

    const file = await readStoredFile(key);
    return new Response(new Uint8Array(file.buffer), {
      status: 200,
      headers: {
        'Content-Type': file.contentType,
        'Content-Disposition': `inline; filename="${file.fileName}"`,
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (err: any) {
    if (err?.code === 'ENOENT' || String(err?.message).includes('not found')) {
      return jsonError('File not found', 404);
    }
    return handleAuthError(err);
  }
}
