import { after, NextResponse } from 'next/server';
import { verifyMetaSignature } from '@/lib/meta-signature';
import { autoReply, recordIncoming, recordStatus } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

/** Meta's verification handshake. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const expected = process.env.WHATSAPP_VERIFY_TOKEN || process.env.META_VERIFY_TOKEN;
  const challenge = searchParams.get('hub.challenge');
  if (expected && challenge && searchParams.get('hub.mode') === 'subscribe' && searchParams.get('hub.verify_token') === expected) {
    return new Response(challenge, { status: 200, headers: { 'Content-Type': 'text/plain' } });
  }
  return NextResponse.json({ success: false, error: 'Webhook verification failed' }, { status: 403 });
}

/** Incoming customer messages and delivery statuses. */
export async function POST(request: Request) {
  const rawBody = await request.text();
  const appSecret = process.env.META_APP_SECRET;
  const isProduction = process.env.NODE_ENV === 'production';
  if (isProduction && !appSecret) {
    return NextResponse.json({ success: false, error: 'Webhook is not configured' }, { status: 503 });
  }
  if (appSecret && !verifyMetaSignature(rawBody, request.headers.get('x-hub-signature-256'), appSecret)) {
    return NextResponse.json({ success: false, error: 'Invalid signature' }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody || '{}');
    const replies: { leadId: string; messageId: string }[] = [];
    for (const entry of payload.entry || []) {
      for (const change of entry.changes || []) {
        const value = change.value;
        if (change.field !== 'messages' || !value) continue;
        const ourNumber = process.env.WHATSAPP_PHONE_NUMBER_ID;
        if (ourNumber && value.metadata?.phone_number_id && value.metadata.phone_number_id !== ourNumber) continue;
        for (const message of value.messages || []) {
          const reply = await recordIncoming(message, value.contacts);
          if (reply) replies.push(reply);
        }
        for (const status of value.statuses || []) await recordStatus(status);
      }
    }
    // Meta expects a quick answer, so the AI reply runs after the response.
    if (replies.length) after(() => Promise.all(replies.map((r) => autoReply(r.leadId, r.messageId))));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('WhatsApp webhook error:', error);
    // Meta retries on failure; stored messages are de-duplicated by their id.
    return NextResponse.json({ success: false, error: 'Webhook processing failed' }, { status: 500 });
  }
}
