import crypto from 'crypto';

/** Checks X-Hub-Signature-256, which Meta computes over the raw body with the app secret. */
export function verifyMetaSignature(rawBody: string, header: string | null, appSecret: string): boolean {
  if (!header?.startsWith('sha256=')) return false;
  const expected = Buffer.from(crypto.createHmac('sha256', appSecret).update(rawBody, 'utf8').digest('hex'));
  const received = Buffer.from(header.slice('sha256='.length));
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}
