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


// ---- MOCK batch catalogue (shape copied from krishihaat-server batch.view.ts; behaviour is a simplified stand-in) ----
const CATS = ['Fruit', 'Vegetable', 'Rice & Grain', 'Fish', 'Honey & Dairy', 'Spice'];
const DISTRICTS_M = ['Rajshahi', 'Dhaka', 'Khulna', 'Sylhet'];
const BATCHES = Array.from({ length: 14 }, (_, i) => {
  const total = 100; const avail = i === 3 ? 0 : 100 - i * 3;
  return {
    id: `b${String(i + 1).padStart(2, '0')}`, cropId: 'c1', cropName: ['Mango', 'Tomato', 'Rice', 'Hilsa', 'Honey', 'Turmeric'][i % 6], category: CATS[i % 6],
    title: `Mock harvest batch ${i + 1}`, description: 'A mock batch description long enough to look realistic on the page.', image: 'http://127.0.0.1:1/missing.jpg',
    district: DISTRICTS_M[i % 4], harvestDate: new Date(Date.UTC(2027, 0, 10 + i) - 6 * 3600e3).toISOString(), orderClosesAt: new Date(Date.UTC(2027, 0, 11 + i) - 6 * 3600e3).toISOString(),
    totalKg: total, availableKg: avail, soldKg: total - avail, pricePerKg: 50 + i * 10, minOrderKg: 5, deliveryCharge: 60, status: 'open', isSoldOut: avail === 0,
    canOrder: avail > 0, ...(avail === 0 ? { orderBlockReason: 'SOLD_OUT' } : {}), operatorName: 'Karim', farmName: 'Green Farm', createdAt: new Date(Date.UTC(2026, 11, 1 + i)).toISOString(),
  };
});
const SORTS = { 'price-asc': (a, b) => a.pricePerKg - b.pricePerKg, 'price-desc': (a, b) => b.pricePerKg - a.pricePerKg, 'harvest-asc': (a, b) => a.harvestDate.localeCompare(b.harvestDate), latest: (a, b) => b.createdAt.localeCompare(a.createdAt) };
function listBatches(q) {
  const term = (q.get('search') ?? '').toLowerCase();
  let rows = BATCHES.filter((b) => (!term || b.title.toLowerCase().includes(term) || b.cropName.toLowerCase().includes(term)) && (!q.get('category') || b.category === q.get('category')) && (!q.get('district') || b.district === q.get('district')) && (q.get('inStock') !== 'true' || b.availableKg > 0));
  rows = rows.sort(SORTS[q.get('sort') ?? 'latest'] ?? SORTS.latest);
  const limit = Math.min(Number(q.get('limit') ?? 9), 50); const page = Number(q.get('page') ?? 1);
  return { success: true, batches: rows.slice((page - 1) * limit, page * limit), total: rows.length, page, limit, totalPages: Math.ceil(rows.length / limit) };
}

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
  if (url.pathname === '/api/batches') {
    if ((url.searchParams.get('search') ?? '') === '__fail') return send(res, 500, { success: false, error: { code: 'SERVER_ERROR', message: 'boom' } });
    return send(res, 200, listBatches(url.searchParams));
  }
  const one = /^\/api\/batches\/([^/]+)$/.exec(url.pathname);
  if (one) {
    if (one[1] === 'broken') return send(res, 500, { success: false, error: { code: 'SERVER_ERROR', message: 'boom' } });
    const b = BATCHES.find((x) => x.id === one[1]);
    return b ? send(res, 200, { success: true, batch: b }) : send(res, 404, { success: false, error: { code: 'NOT_FOUND', message: 'Batch not found' } });
  }
  if (url.pathname === '/health') return send(res, 200, { ok: true });
  send(res, 404, { success: false, error: { code: 'NOT_FOUND', message: 'Not found' } });
}).listen(PORT, '127.0.0.1', () => process.stdout.write(`mock api on ${PORT}\n`));
