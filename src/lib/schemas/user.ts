import { z } from 'zod';
import { ROLES } from '../auth/roles';

/** Shape of GET /api/users/me (docs/API-CONTRACT.md, Phase 2 addendum). Unknown extra fields are dropped. */
export const currentUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  image: z.string().nullable().optional(),
  role: z.enum(ROLES),
  phone: z.string().nullable().optional(),
  district: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  farmName: z.string().nullable().optional(),
  isVerified: z.boolean(),
  createdAt: z.string().nullable().optional(),
});
export type CurrentUser = z.infer<typeof currentUserSchema>;
export const meResponseSchema = z.object({ success: z.literal(true), user: currentUserSchema });
