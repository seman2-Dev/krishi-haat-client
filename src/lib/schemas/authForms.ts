import { z } from 'zod';
import { DISTRICTS } from '../constants/geo';

/** Mirrors krishihaat-server src/config/constants.ts BD_PHONE_REGEX and src/auth/validation.ts. The server stays authoritative and re-validates. */
export const BD_PHONE_REGEX = /^(\+?88)?01[3-9]\d{8}$/;
export const normalizePhone = (v: string) => v.replace(/[\s-]/g, '');

export const passwordSchema = z
  .string()
  .min(6, 'Password must be at least 6 characters')
  .max(128, 'Password must be at most 128 characters')
  .refine((v) => /[a-z]/.test(v), 'Password must contain a lowercase letter')
  .refine((v) => /[A-Z]/.test(v), 'Password must contain an uppercase letter');

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    role: z.enum(['user', 'operator']),
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80, 'Name is too long'),
    email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address').max(254),
    phone: z.string().min(1, 'Mobile number is required').refine((v) => BD_PHONE_REGEX.test(normalizePhone(v)), 'Enter a valid Bangladesh mobile number (e.g. 01712345678)'),
    district: z.string().min(1, 'Select your district').refine((v) => (DISTRICTS as readonly string[]).includes(v), 'Select one of the 64 districts'),
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm your password'),
    farmName: z.string().trim().max(100, 'Farm name is too long').optional(),
    address: z.string().trim().max(300, 'Address is too long').optional(),
  })
  .superRefine((v, ctx) => {
    if (v.password !== v.confirmPassword) ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Passwords do not match' });
    if (v.role === 'operator' && (v.farmName ?? '').trim().length < 2) ctx.addIssue({ code: 'custom', path: ['farmName'], message: 'Farm name is required for farmers (at least 2 characters)' });
  });
export type RegisterValues = z.infer<typeof registerSchema>;

/** The exact body sent to POST /api/auth/sign-up/email. `isVerified` is never sent; `role` is only ever user|operator (the server coerces anything else). */
export function toSignUpBody(v: RegisterValues) {
  return {
    name: v.name.trim(), email: v.email.trim().toLowerCase(), password: v.password, phone: normalizePhone(v.phone), district: v.district, role: v.role,
    ...(v.role === 'operator' ? { farmName: (v.farmName ?? '').trim() } : {}),
    ...(v.address?.trim() ? { address: v.address.trim() } : {}),
  };
}
