import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Endpoints that are intentionally reachable without a staff session.
const PUBLIC_API = ['/api/auth/login', '/api/auth/logout', '/api/auth/forgot-password', '/api/auth/reset-password', '/api/health', '/api/webhooks/', '/api/public/'];

function guardApi(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PUBLIC_API.some((p) => pathname === p || (p.endsWith('/') && pathname.startsWith(p)))) {
    return NextResponse.next();
  }

  // Cheap first gate. Route handlers verify the signature and role.
  if (!request.cookies.get('smartindia_session')?.value) {
    return NextResponse.json({ success: false, error: 'Authentication required. Please sign in.' }, { status: 401 });
  }

  // Reject cross-site writes made with the user's cookie.
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (origin && host && !['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    let originHost = '';
    try {
      originHost = new URL(origin).host;
    } catch {}
    if (originHost !== host) {
      return NextResponse.json({ success: false, error: 'Cross-site request rejected.' }, { status: 403 });
    }
  }

  return NextResponse.next();
}

// Read at runtime so the allowed embedding sites can change without a rebuild.
function withSecurityHeaders(response: NextResponse, pathname: string) {
  const isChat = pathname === '/chat';
  const embedders = isChat ? (process.env.CHAT_EMBED_ORIGINS || '').split(/[\s,]+/).filter((o) => /^https?:\/\/[^;'"]+$/.test(o)) : [];
  response.headers.set('Content-Security-Policy', ["frame-ancestors 'self'", ...embedders].join(' '));
  if (!embedders.length) response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000');
  }
  return response;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = pathname.startsWith('/api/') ? guardApi(request) : NextResponse.next();
  return withSecurityHeaders(response, pathname);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.svg|icons.svg).*)'],
};
