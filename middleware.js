// Password protection for the whole site (HTTP Basic Auth).
// Set SITE_PASSWORD (and optionally SITE_USER) in Vercel: Project → Settings → Environment Variables.
export const config = { matcher: '/:path*' };

export default function middleware(request) {
  const pass = process.env.SITE_PASSWORD;
  const user = process.env.SITE_USER || 'guide';
  if (!pass) {
    return new Response('Site locked: SITE_PASSWORD is not set in Vercel.', { status: 503 });
  }
  const auth = request.headers.get('authorization') || '';
  if (auth.startsWith('Basic ')) {
    try {
      const [u, ...rest] = atob(auth.slice(6)).split(':');
      if (u === user && rest.join(':') === pass) return; // let the request through
    } catch (e) {}
  }
  return new Response('Password required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Den Gamle By Guide", charset="UTF-8"', 'Cache-Control': 'no-store' },
  });
}
