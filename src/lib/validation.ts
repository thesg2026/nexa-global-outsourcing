import { z } from 'zod';

export const enquirySchema = z.object({
  submission_id: z.string().uuid(),
  enquiry_type: z.enum(['quote', 'partnership']),
  client_type: z.enum(['business', 'accounting_firm']).optional(),
  market: z.enum(['au', 'uk', 'us', 'other']),
  services: z.array(z.string().max(80)).max(30).default([]),
  full_finance_function: z.boolean().default(false),
  plan: z.string().max(80).optional(),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  company: z.string().trim().min(1).max(160),
  country: z.string().trim().min(1).max(80),
  software: z.string().trim().max(200).optional(),
  workload: z.string().trim().max(300).optional(),
  desired_start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal('')),
  message: z.string().trim().max(2000).optional(),
  source_url: z.string().max(500).optional(),
  campaign: z.record(z.string().max(200)).optional(),
  website: z.string().max(0).optional(), // honeypot: must be empty
  turnstile_token: z.string().optional(),
}).refine((v) => v.services.length > 0 || v.full_finance_function, {
  message: 'Choose at least one service or the full finance function', path: ['services'],
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const applicationFieldsSchema = z.object({
  submission_id: z.string().uuid(),
  full_name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional(),
  location: z.string().trim().max(120).optional(),
  years_experience: z.coerce.number().min(0).max(60).optional(),
  links: z.array(z.string().url().max(300)).max(5).default([]),
  consent: z.literal('true'),
  website: z.string().max(0).optional(),
  turnstile_token: z.string().optional(),
});

export const CV_MAX_BYTES = Number(process.env.CV_MAX_BYTES ?? 5 * 1024 * 1024);

/** PDF magic bytes: do not trust the browser-supplied MIME type or extension. */
export function looksLikePdf(buf: Uint8Array) {
  return buf.length > 5 && buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46 && buf[4] === 0x2d;
}

export const contactSchema = z.object({
  submission_id: z.string().uuid(),
  kind: z.enum(['message', 'callback']).default('message'),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional(),
  company: z.string().trim().max(160).optional(),
  market: z.enum(['au', 'uk', 'us', 'other']).default('other'),
  topic: z.string().trim().max(80).optional(),
  preferred_time: z.string().trim().max(120).optional(),
  message: z.string().trim().max(2000).optional(),
  source_url: z.string().max(500).optional(),
  consent: z.literal(true),
  website: z.string().max(0).optional(), // honeypot
  turnstile_token: z.string().optional(),
}).refine((v) => v.kind === 'callback' ? !!v.phone : !!v.message, { message: 'Add a phone number for a callback, or a message', path: ['message'] });

export const subscribeSchema = z.object({
  email: z.string().trim().email().max(200),
  market: z.enum(['au', 'uk', 'us', 'other']).default('other'),
  source_url: z.string().max(500).optional(),
  consent: z.literal(true),
  website: z.string().max(0).optional(),
  turnstile_token: z.string().optional(),
});
