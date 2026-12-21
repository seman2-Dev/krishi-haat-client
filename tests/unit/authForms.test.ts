import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema, toSignUpBody } from '@/lib/schemas/authForms';

const valid = { role: 'user' as const, name: 'Rahim Uddin', email: 'Rahim@Example.com ', phone: '0171-234 5678', district: 'Dhaka', password: 'Passw0rd', confirmPassword: 'Passw0rd' };
const issues = (v: unknown) => { const r = registerSchema.safeParse(v); return r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`); };

describe('registerSchema (mirrors server rules)', () => {
  it('accepts a valid buyer', () => expect(issues(valid)).toEqual([]));
  it.each([['short', 'Ab1'], ['no uppercase', 'passw0rd'], ['no lowercase', 'PASSW0RD']])('rejects weak password: %s', (_n, pw) => expect(issues({ ...valid, password: pw, confirmPassword: pw }).some((i) => i.startsWith('password'))).toBe(true));
  it('rejects mismatched confirmation', () => expect(issues({ ...valid, confirmPassword: 'Different1' })).toContain('confirmPassword: Passwords do not match'));
  it.each(['12345', '02712345678', '017123456', 'abc'])('rejects phone %s', (phone) => expect(issues({ ...valid, phone }).some((i) => i.startsWith('phone'))).toBe(true));
  it.each(['01712345678', '+8801712345678', '8801712345678', '01912-345678'])('accepts phone %s', (phone) => expect(issues({ ...valid, phone })).toEqual([]));
  it('requires one of the 64 districts', () => { expect(issues({ ...valid, district: '' }).length).toBeGreaterThan(0); expect(issues({ ...valid, district: 'Atlantis' }).length).toBeGreaterThan(0); });
  it('requires farmName for operators only', () => {
    expect(issues({ ...valid, role: 'operator' }).some((i) => i.startsWith('farmName'))).toBe(true);
    expect(issues({ ...valid, role: 'operator', farmName: 'Green Farm' })).toEqual([]);
  });
});

describe('toSignUpBody (what is sent to the server)', () => {
  it('normalises, never sends isVerified, never sends confirmPassword', () => {
    const body = toSignUpBody(registerSchema.parse(valid));
    expect(body).toEqual({ name: 'Rahim Uddin', email: 'rahim@example.com', password: 'Passw0rd', phone: '01712345678', district: 'Dhaka', role: 'user' });
    expect(body).not.toHaveProperty('isVerified');
    expect(body).not.toHaveProperty('confirmPassword');
  });
  it('adds farmName only for operators and address only when given', () => {
    const op = toSignUpBody(registerSchema.parse({ ...valid, role: 'operator', farmName: ' Green Farm ', address: ' Road 1 ' }));
    expect(op).toMatchObject({ role: 'operator', farmName: 'Green Farm', address: 'Road 1' });
    expect(toSignUpBody(registerSchema.parse({ ...valid, farmName: 'ignored' }))).not.toHaveProperty('farmName');
  });
});

describe('loginSchema', () => {
  it('needs email and password', () => { expect(loginSchema.safeParse({ email: '', password: '' }).success).toBe(false); expect(loginSchema.safeParse({ email: 'a@b.co', password: 'x' }).success).toBe(true); });
  it('rejects an invalid email', () => expect(loginSchema.safeParse({ email: 'nope', password: 'x' }).success).toBe(false));
});
