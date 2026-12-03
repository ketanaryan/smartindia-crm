import crypto from 'crypto';
import { Role } from '@prisma/client';

export const SESSION_COOKIE_NAME = 'smartindia_session';

export interface SessionPayload {
  id: string;
  email: string;
  name: string;
  role: Role;
  department?: string;
  designation?: string;
  exp: number;
}

const PLACEHOLDER_SECRETS = [
  'your-production-nextauth-secret-min-32-chars',
  'smartindia_dev_fallback_secret_change_in_coolify',
  'smartindia_super_secure_jwt_secret_key_2026_production',
];

function getSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === 'production') {
    // Fail closed: a guessable secret would let anyone forge an admin session.
    if (!secret || secret.length < 32 || PLACEHOLDER_SECRETS.includes(secret)) {
      throw new Error('NEXTAUTH_SECRET must be set to a unique random value of at least 32 characters');
    }
    return secret;
  }
  return secret || 'local-development-only-secret';
}

export function signSessionToken(
  payload: Omit<SessionPayload, 'exp'>,
  ttlSeconds = 60 * 60 * 24 * 7
): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  try {
    const [encoded, sig] = token.split('.');
    if (!encoded || !sig) return null;

    const expectedSig = crypto
      .createHmac('sha256', getSecret())
      .update(encoded)
      .digest('base64url');

    const sigBuf = Buffer.from(sig, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export interface PasswordResetPayload {
  uid: string;
  email: string;
  hp: string; // first 12 chars of current password hash so token becomes invalid once used
  exp: number;
}

export function signPasswordResetToken(
  userId: string,
  email: string,
  passwordHash: string,
  ttlSeconds = 60 * 15
): string {
  const payload: PasswordResetPayload = {
    uid: userId,
    email,
    hp: passwordHash.slice(0, 12),
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSecret())
    .update(`pwdreset:${encoded}`)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyPasswordResetToken(token: string | undefined | null): PasswordResetPayload | null {
  if (!token || !token.includes('.')) return null;
  try {
    const [encoded, sig] = token.split('.');
    if (!encoded || !sig) return null;

    const expectedSig = crypto
      .createHmac('sha256', getSecret())
      .update(`pwdreset:${encoded}`)
      .digest('base64url');

    const sigBuf = Buffer.from(sig, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as PasswordResetPayload;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}
