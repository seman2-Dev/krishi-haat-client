// Minimal STAND-IN for krishihaat-server used ONLY by the Playwright suite (never shipped, never claimed as the real server).
// Session "cookie" value decides the scenario: user | operator | admin | expired | fail.
import http from 'node:http';

const PORT = Number(process.env.MOCK_API_PORT ?? 5055);
const ORIGIN = process.env.MOCK_ALLOWED_ORIGIN ?? 'http://127.0.0.1:3100';
const COOKIE = 'better-auth.session_token';
const exp = () => Math.floor(Date.now() / 1000) + 900;
const jwt = (who) => `h.${Buffer.from(JSON.stringify({ exp: exp(), who })).toString('base64url')}.s`;
const users = {
  user: { id: 'u1', name: 'Rahim Uddin', email: 'rahim@example.com', role: 'user', isVerified: false },
  operator: { id: 'o1', name: 'Karim Farms', email: 'karim@example.com', role: 'operator', isVerified: true },
  admin: { id: 'a1', name: 'Site Admin', email: 'admin@example.com', role: 'admin', isVerified: true },
};
const scenario = (req) => (req.headers.cookie ?? '').split(/;\s*/).map((c) => c.split('=')).find(([k]) => k === COOKIE)?.[1];
const send = (res, code, body) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };

http.createServer((req, res) => {
  res.setHeader('access-control-allow-origin', ORIGIN);
  res.setHeader('access-control-allow-headers', 'authorization, content-type');
  res.setHeader('access-control-allow-credentials', 'true');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  const url = new URL(req.url, 'http://x');
  const s = scenario(req);
  if (url.pathname === '/api/auth/get-session') {
    if (s === 'fail') return send(res, 500, { message: 'boom' });
    if (users[s]) return send(res, 200, { session: { id: 's', userId: users[s].id, expiresAt: new Date(Date.now() + 864e5).toISOString() }, user: users[s] });
    return send(res, 200, null);
  }
  if (url.pathname === '/api/auth/token') return users[s] ? send(res, 200, { token: jwt(s) }) : send(res, 401, { message: 'no session' });
  if (url.pathname === '/api/auth/sign-out') { res.setHeader('set-cookie', `${COOKIE}=; Max-Age=0; Path=/`); return send(res, 200, { success: true }); }
  if (url.pathname === '/api/users/me') {
    if (!/^Bearer h\./.test(req.headers.authorization ?? '')) return send(res, 401, { success: false, error: { code: 'UNAUTHORIZED', message: 'Sign in required' } });
    // MOCK ONLY: the scenario rides inside the token so this stand-in can answer per role. The real client never reads a role from the token.
    const claims = JSON.parse(Buffer.from(req.headers.authorization.split('.')[1], 'base64url').toString());
    return users[claims.who] ? send(res, 200, { success: true, user: users[claims.who] }) : send(res, 401, { success: false, error: { code: 'UNAUTHORIZED', message: 'Sign in required' } });
  }
  if (url.pathname === '/health') return send(res, 200, { ok: true });
  send(res, 404, { success: false, error: { code: 'NOT_FOUND', message: 'Not found' } });
}).listen(PORT, '127.0.0.1', () => process.stdout.write(`mock api on ${PORT}\n`));
