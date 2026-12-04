import { Role } from '@prisma/client';
import { requireAuth, handleAuthError } from '@/lib/auth-guard';
import { canUseClientChat } from '@/lib/roles';
import { subscribeRealtimeEvents, RealtimeEvent } from '@/lib/realtime';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const isClient = user.role === Role.CLIENT;
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      start(controller) {
        const send = (chunk: string) => {
          try {
            controller.enqueue(encoder.encode(chunk));
          } catch {
            // Stream closed
          }
        };

        send(`event: ready\ndata: ${JSON.stringify({ ok: true })}\n\n`);

        const unsubscribe = subscribeRealtimeEvents((evt: RealtimeEvent) => {
          // Strict RBAC isolation: CLIENT users never see internal team messages or WhatsApp leads
          if (isClient) {
            if (evt.type === 'whatsapp.message') return;
            if (evt.type === 'chat.message' && !evt.isClientVisible) return;
          }
          if (evt.type === 'chat.message' && evt.isClientVisible && !canUseClientChat(user)) return;
          send(`event: ${evt.type}\ndata: ${JSON.stringify(evt)}\n\n`);
        });

        const heartbeat = setInterval(() => {
          send(`: heartbeat\n\n`);
        }, 20_000);

        const cleanup = () => {
          clearInterval(heartbeat);
          unsubscribe();
          try {
            controller.close();
          } catch {}
        };

        request.signal.addEventListener('abort', cleanup);
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  } catch (err) {
    return handleAuthError(err);
  }
}
