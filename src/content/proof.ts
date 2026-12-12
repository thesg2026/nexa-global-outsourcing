// PROOF POINTS. Leave every list empty until NEXA can back the item with evidence.
//
// The site shows a section only when its list has entries, so nothing appears until you add real, verifiable facts.
// Do not add rankings ("top firm"), client counts, awards or testimonials unless NEXA can show the source and, for
// quotes and logos, holds written permission from the person or company.
//
// Examples (delete the // to use):
//   stats: [{ value: '120+', label: 'Clients supported since 2020' }],        // only with a real, current figure
//   clients: [{ name: 'Client Pty Ltd', logo: '/images/clients/client.svg' }], // only with written permission
//   testimonials: [{ quote: '…', name: 'Jane Doe', role: 'Finance Director, Client Ltd' }], // only with written approval
//   credentials: [{ title: 'Registered in Nepal', detail: 'Company registration no. …' }],  // only verified items

export type Stat = { value: string; label: string };
export type ClientLogo = { name: string; logo: string };
export type Testimonial = { quote: string; name: string; role: string };
export type Credential = { title: string; detail: string };

export const proof: { stats: Stat[]; clients: ClientLogo[]; testimonials: Testimonial[]; credentials: Credential[] } = {
  stats: [],
  clients: [],
  testimonials: [],
  credentials: [],
};
