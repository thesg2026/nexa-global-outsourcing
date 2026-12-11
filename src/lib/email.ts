// Provider-agnostic transactional send. Written against Resend's HTTP API; swap the fetch for another provider if NEXA picks one.
import { SITE } from './site';

type P = Record<string, string>;

export function renderEmail(kind: string, p: P): { subject: string; text: string } {
  const admin = `${SITE.url}/admin`;
  switch (kind) {
    case 'lead_ack':
      return { subject: 'We have received your enquiry', text: `Hello ${p.name},\n\nThank you for contacting NEXA. Your reference is ${p.ref}. Your market relationship team will be in touch.\n\nPlease do not send financial records by email.\n\nNEXA` };
    case 'lead_staff':
      return { subject: `New ${p.type} enquiry (${p.market})`, text: `A new enquiry is waiting.\n\nOpen it: ${admin}/leads/${p.lead_id}` };
    case 'application_ack':
      return { subject: `Application received: ${p.role}`, text: `Hello ${p.name},\n\nWe have received your application for ${p.role}. Your reference is ${p.ref}.\n\nNEXA Careers` };
    case 'application_staff':
      return { subject: `New application: ${p.role}`, text: `A new application (${p.ref}) was submitted for ${p.role}.\n\nReview it: ${admin}/applications` };
    default:
      throw new Error(`Unknown notification kind: ${kind}`);
  }
}

export async function sendEmail(to: string, subject: string, text: string) {
  const key = process.env.EMAIL_PROVIDER_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) throw new Error('Email provider is not configured');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, subject, text }),
  });
  if (!r.ok) throw new Error(`Provider responded ${r.status}`);
}
