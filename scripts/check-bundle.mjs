// Fails if the BUILT client (.next/static, i.e. what ships to browsers) contains gateway/server secrets or server-only env names.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = join(process.cwd(), '.next', 'static');
// NOTE: the bare NAME `BETTER_AUTH_SECRET` legitimately appears inside the better-auth library's env accessor (no value); only a name WITH a value is a leak.
const FORBIDDEN = [/SSLCOMMERZ_STORE_PASSWORD/, /SSLCOMMERZ_STORE_ID/, /GEMINI_API_KEY/, /IMGBB_API_KEY/, /MONGODB_URI/, /BETTER_AUTH_SECRET["']?\s*[:=]\s*["'][^"']{8,}/, /JWT_PRIVATE/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /mongodb(\+srv)?:\/\/[^\s"']+:[^\s"']+@/];
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
let files;
try { files = walk(root).filter((f) => /\.(js|css|html|json|map)$/.test(f)); } catch { process.stderr.write('No .next/static; run `npm run build` first.\n'); process.exit(2); }
const hits = [];
for (const f of files) { const t = readFileSync(f, 'utf8'); for (const re of FORBIDDEN) if (re.test(t)) hits.push(`${f}: ${re}`); }
if (hits.length) { process.stderr.write(`BUNDLE CHECK FAILED\n${hits.join('\n')}\n`); process.exit(1); }
process.stdout.write(`BUNDLE CHECK: clean (${files.length} files scanned)\n`);
