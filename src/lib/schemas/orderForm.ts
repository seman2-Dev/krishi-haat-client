import { z } from 'zod';
import { DISTRICTS } from '../constants/geo';
import { estimateOrder } from '../order/estimate';
import type { Batch } from './batch';
import { BD_PHONE_REGEX, normalizePhone } from './authForms';

/**
 * Pre-order form fields (B-09). PHASE 5: validation + live estimate only; nothing is submitted yet.
 * Server rules mirrored: deliveryAddress 5-300 chars, whole-number quantity within [minOrderKg, availableKg]. The server re-validates everything.
 */
export const makeOrderFormSchema = (b: Pick<Batch, 'pricePerKg' | 'deliveryCharge' | 'minOrderKg' | 'availableKg'>) =>
  z.object({
    phone: z.string().min(1, 'Mobile number is required').refine((v) => BD_PHONE_REGEX.test(normalizePhone(v)), 'Enter a valid Bangladesh mobile number (e.g. 01712345678)'),
    deliveryDistrict: z.string().min(1, 'Select the delivery district').refine((v) => (DISTRICTS as readonly string[]).includes(v), 'Select one of the 64 districts'),
    deliveryAddress: z.string().trim().min(5, 'Enter the full delivery address (at least 5 characters)').max(300, 'Address is too long'),
    quantityKg: z.string().superRefine((v, ctx) => { const e = estimateOrder(b, v); if (!e.ok) ctx.addIssue({ code: 'custom', message: e.error ?? 'Invalid quantity' }); }),
  });
export type OrderFormValues = z.infer<ReturnType<typeof makeOrderFormSchema>>;
