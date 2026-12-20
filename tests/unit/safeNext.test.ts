import { describe, expect, it } from 'vitest';
import { loginUrlFor, safeNext } from '@/lib/auth/safeNext';

describe('safeNext (open-redirect protection)', () => {
  it.each(['/dashboard/user', '/batches?category=Fruit', '/payment/success?tranId=abc'])('accepts internal path %s', (p) => expect(safeNext(p)).toBe(p));
  it.each([
    'https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)', 'data:text/html,x', '/%2F%2Fevil.example',
    '/%5Cevil.example', 'evil', '', null, undefined, 42, '/a\nb', '/ok\u0000',
  ])('rejects %j', (p) => expect(safeNext(p as unknown)).toBe('/'));
  it('uses the provided fallback', () => expect(safeNext('//x', '/dashboard')).toBe('/dashboard'));
  it('loginUrlFor encodes the target and sanitises it', () => {
    expect(loginUrlFor('/dashboard/user?x=1')).toBe('/login?next=%2Fdashboard%2Fuser%3Fx%3D1');
    expect(loginUrlFor('//evil.example')).toBe('/login?next=%2F');
  });
});
