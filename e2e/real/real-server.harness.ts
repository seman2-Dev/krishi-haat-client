/**
 * Starts the REAL krishihaat-server application code (Express routes, validation, BetterAuth hooks/JWT/bearer/cookies, batch/crop/order services)
 * on STAND-IN storage: BetterAuth's in-memory adapter and the server test suite's in-memory repositories, with the mock SSLCommerz gateway.
 *   - It proves the client talks correctly to the real HTTP contract.
 *   - It does NOT exercise MongoDB, Mongoose mapping, Atlas, real Google OAuth, SSLCommerz, HTTPS or any deployment.
 * Needs a checkout of krishihaat-server (with `npm ci` done) pointed to by KRISHIHAAT_SERVER_DIR. Nothing from the server is copied into this repo.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { it } from 'vitest';

it('serves the real krishihaat-server app until killed', async () => {
  const dir = process.env.KRISHIHAAT_SERVER_DIR;
  if (!dir) throw new Error('Set KRISHIHAAT_SERVER_DIR to a krishihaat-server checkout.');
  const PORT = Number(process.env.REAL_SERVER_PORT ?? 5056);
  const CLIENT = process.env.E2E_CLIENT_ORIGIN ?? 'http://localhost:3101';
  const load = (p: string) => import(/* @vite-ignore */ `${dir}/${p}`);

  const { makeTestApp } = await load('tests/support/testApp.ts');
  const { setStored } = await load('tests/support/authFlow.ts');
  const t = makeTestApp({ CORS_ORIGINS: CLIENT, CLIENT_URL: CLIENT, SERVER_PUBLIC_URL: `http://127.0.0.1:${PORT}` }, undefined, () => new Date());
  const server = t.app.listen(PORT, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const base = `http://127.0.0.1:${PORT}`;

  async function call(method: string, path: string, body?: unknown, jwt?: string) {
    const res = await fetch(`${base}${path}`, { method, headers: { 'content-type': 'application/json', origin: CLIENT, ...(jwt ? { authorization: `Bearer ${jwt}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${JSON.stringify(json)}`);
    return { json, headers: res.headers };
  }
  async function actor(email: string, over: Record<string, unknown>, rowPatch: Record<string, unknown>, id: string) {
    const r = await call('POST', '/api/auth/sign-up/email', { name: email.split('@')[0], email, password: 'Passw0rd', phone: '01712345678', district: 'Dhaka', ...over });
    // Issue the JWT BEFORE rewriting the row id, exactly like the server's own test helpers (the in-memory adapter issues non-ObjectId ids).
    const token = r.headers.get('set-auth-token') as string;
    const jwt = (await (await fetch(`${base}/api/auth/token`, { headers: { authorization: `Bearer ${token}` } })).json()).token as string;
    setStored(t, email, { id, ...rowPatch });
    return jwt;
  }

  // ---- seed through the real HTTP routes (same path the dashboards will use later) ----
  const admin = await actor('seed-admin@example.com', {}, { role: 'admin', isVerified: true }, '0'.repeat(23) + '1');
  const op = await actor('seed-op@example.com', { role: 'operator', farmName: 'Green Farm', name: 'Karim Farmer' }, { isVerified: true }, '0'.repeat(23) + '2');
  const crops = [['Himsagar Mango', 'Fruit'], ['Banana', 'Fruit'], ['Tomato', 'Vegetable'], ['Brinjal', 'Vegetable'], ['Miniket Rice', 'Rice & Grain'], ['Hilsa', 'Fish'], ['Sundarban Honey', 'Honey & Dairy'], ['Turmeric', 'Spice']];
  const cropIds: Record<string, string> = {};
  for (const [name, category] of crops as [string, string][]) cropIds[name] = (await call('POST', '/api/crops', { name, category, image: 'https://images.example.com/c.jpg' }, admin)).json.crop.id;
  const day = (n: number) => new Date(Date.now() + n * 86400e3 + 6 * 3600e3).toISOString().slice(0, 10); // Dhaka calendar day n days ahead (>= tomorrow)
  const districts = ['Rajshahi', 'Dhaka', 'Khulna', 'Sylhet', 'Chattogram'];
  const ids: string[] = [];
  for (let i = 0; i < 12; i++) {
    const [name] = (crops as [string, string][])[i % crops.length]!;
    const b = (await call('POST', '/api/batches', { cropId: cropIds[name], title: `Seed batch ${String(i + 1).padStart(2, '0')} ${name}`, description: 'Seeded by the real-server harness for client integration tests.', image: 'https://127.0.0.1:1/none.jpg', district: districts[i % districts.length], harvestDate: day(2 + i), totalKg: 100, pricePerKg: 50 + i * 10, minOrderKg: 5, deliveryCharge: 60 }, op)).json.batch;
    ids.push(b.id);
  }
  // One dispatched batch: still reachable by id, but not in the public (open-only) list.
  const dispatched = (await call('POST', '/api/batches', { cropId: cropIds['Hilsa'], title: 'Dispatched hilsa batch', description: 'This batch has already been dispatched by the farmer.', image: 'https://images.example.com/h.jpg', district: 'Barishal', harvestDate: day(1), totalKg: 50, pricePerKg: 900, minOrderKg: 1, deliveryCharge: 100 }, op)).json.batch;
  await call('PATCH', `/api/batches/${dispatched.id}/status`, { status: 'dispatched' }, op);
  mkdirSync('test-results', { recursive: true });
  writeFileSync('test-results/real-seed.json', JSON.stringify({ openIds: ids, dispatchedId: dispatched.id }));
  process.stdout.write(`real-server ready on ${PORT}; seeded ${ids.length} open batches; dispatched id ${dispatched.id}\n`);

  // tiny readiness + info endpoint on the same port is the real /api/health
  // Readiness probe that only starts answering AFTER seeding finished (the API itself is up earlier).
  createServer((_q, r) => r.end('seeded')).listen(Number(process.env.REAL_READY_PORT ?? 5057), '127.0.0.1');
  await new Promise<void>(() => { /* serve until the process is killed */ });

}, 0);
