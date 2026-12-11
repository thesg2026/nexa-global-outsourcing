import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBlocks, serializeBlocks } from '../src/lib/blocks';
import { zonedToUtc, utcToZoned } from '../src/lib/time';
import { enquirySchema, applicationFieldsSchema, looksLikePdf } from '../src/lib/validation';
import { formatPrice, vacancyOpen, type DbRate } from '../src/lib/pure';

const id = '8f14e45f-ceea-4e7a-9a4b-2f1d6c1b7a10';
const rate = (o: Partial<DbRate>): DbRate => ({ id: 'r', service_slug: 's', model_slug: null, label: 'x', price_type: 'fixed', amount_min: 100, amount_max: null, currency: 'USD', unit: 'per month', limits: null, inclusions: [], addons: [], setup_fee: null, tax_note: null, assumptions: null, ...o });

test('blocks: round trip and link safety', () => {
  const src = '## Title\n\nHello.\n\n- a\n- b\n\n> careful\n\n[Go](/request-a-quote)';
  const r = parseBlocks(src);
  assert.equal(r.error, undefined);
  assert.equal(serializeBlocks(r.blocks), src);
  assert.ok(parseBlocks('[x](javascript:alert(1))').error, 'javascript: links are rejected');
  assert.ok(parseBlocks('[x](//evil.example)').error, 'protocol-relative links are rejected');
});

test('time: wall-clock in a zone converts to UTC and back, including DST', () => {
  assert.equal(zonedToUtc('2026-12-11T17:00', 'Asia/Kathmandu'), '2026-12-11T11:15:00.000Z');
  assert.equal(zonedToUtc('2026-07-01T09:00', 'Europe/London'), '2026-07-01T08:00:00.000Z');
  assert.equal(zonedToUtc('2026-01-15T09:00', 'Europe/London'), '2026-01-15T09:00:00.000Z');
  assert.equal(utcToZoned('2026-12-11T11:15:00.000Z', 'Asia/Kathmandu'), '2026-12-11T17:00');
  assert.equal(zonedToUtc('', 'Asia/Kathmandu'), null);
});

test('enquiry: needs a service or full finance function, rejects honeypot content', () => {
  const base = { submission_id: id, enquiry_type: 'quote', market: 'au', name: 'A', email: 'a@b.co', company: 'C', country: 'AU' };
  assert.equal(enquirySchema.safeParse({ ...base, services: [] }).success, false);
  assert.equal(enquirySchema.safeParse({ ...base, services: ['monthly-bookkeeping'] }).success, true);
  assert.equal(enquirySchema.safeParse({ ...base, full_finance_function: true }).success, true);
  assert.equal(enquirySchema.safeParse({ ...base, services: ['x'], website: 'spam' }).success, false);
  assert.equal(enquirySchema.safeParse({ ...base, services: ['x'], email: 'not-an-email' }).success, false);
});

test('application: consent is required', () => {
  const base = { submission_id: id, full_name: 'A', email: 'a@b.co' };
  assert.equal(applicationFieldsSchema.safeParse({ ...base, consent: 'true' }).success, true);
  assert.equal(applicationFieldsSchema.safeParse({ ...base, consent: 'false' }).success, false);
});

test('cv: only real PDFs pass the magic-byte check', () => {
  assert.equal(looksLikePdf(new TextEncoder().encode('%PDF-1.7 ...')), true);
  assert.equal(looksLikePdf(new TextEncoder().encode('MZ executable renamed .pdf')), false);
  assert.equal(looksLikePdf(new Uint8Array(0)), false);
});

test('pricing: one formatter for every price', () => {
  assert.equal(formatPrice(rate({ price_type: 'custom', amount_min: null })), 'Custom quote');
  assert.equal(formatPrice(rate({})), 'USD 100 per month');
  assert.equal(formatPrice(rate({ price_type: 'from', amount_min: 1500 })), 'From USD 1,500 per month');
  assert.equal(formatPrice(rate({ price_type: 'range', amount_min: 100, amount_max: 250.5, unit: null })), 'USD 100 to USD 250.5');
});

test('vacancy: open only while published and inside the window', () => {
  const now = new Date('2026-06-01T00:00:00Z');
  const v = (o: object) => ({ status: 'published', opens_at: null, closes_at: null, ...o });
  assert.equal(vacancyOpen(v({}), now), true);
  assert.equal(vacancyOpen(v({ status: 'closed' }), now), false);
  assert.equal(vacancyOpen(v({ status: 'paused' }), now), false);
  assert.equal(vacancyOpen(v({ closes_at: '2026-05-31T23:59:59Z' }), now), false);
  assert.equal(vacancyOpen(v({ opens_at: '2026-06-02T00:00:00Z' }), now), false);
  assert.equal(vacancyOpen(v({ opens_at: '2026-05-01T00:00:00Z', closes_at: '2026-06-30T00:00:00Z' }), now), true);
});
