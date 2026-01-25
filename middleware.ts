// middleware.ts
import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const requestId = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  const start = Date.now();

  // Log request info
  console.log('[Middleware] Incoming request', {
    requestId,
    method: request.method,
    url: request.url,
    headers: Object.fromEntries(request.headers.entries()),
    timestamp: new Date(start).toISOString(),
  });

  // Set MAINTENANCE_MODE=1 in env to enable
  if (process.env.MAINTENANCE_MODE === '1') {
    return new NextResponse(
      JSON.stringify({ message: 'The site is under maintenance. Please try again later.' }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': '3600',
          'X-Request-Id': requestId,
        },
      }
    );
  }

  // --- Security Headers ---
  const response = NextResponse.next();
  response.headers.set('X-Request-Id', requestId);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'geolocation=(), microphone=()');

  // Next.js provides geo info in middleware (if deployed on Vercel)
  const geo = (request as any).geo;
  if (geo) {
    response.headers.set('X-Geo-Country', geo.country || '');
    response.headers.set('X-Geo-Region', geo.region || '');
    response.headers.set('X-Geo-City', geo.city || '');
  }

  // response.headers.set('Access-Control-Allow-Origin', '*');

  // Log response time when response is sent (best effort, since middleware is sync)
  const duration = Date.now() - start;
  console.log('[Middleware] Request processed', {
    requestId,
    durationMs: duration,
    url: request.url,
  });

  return response;
}

// Optionally, match only API routes or all routes
export const config = {
  matcher: '/api/:path*',
};
