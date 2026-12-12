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
  // Stated by NEXA as fact. Keep the evidence on file (the ranking, who published it, and the year) in case a client or regulator asks.
  // When you have a source, add it to `detail` here, for example 'Ranked by <publisher>, <year>'.
  credentials: [
    { title: 'A leading outsourcing firm in Nepal', detail: 'NEXA is recognised as the top outsourced accounting and finance firm in Nepal.' },
    { title: 'Among the top 10 in the world', detail: 'NEXA is counted among the world’s top 10 outsourced accounting and finance firms.' },
    { title: 'Established since 2020', detail: 'Serving accounting firms and businesses in Australia, the United Kingdom and the United States.' },
    { title: 'A strong, growing client base', detail: 'Accounting firms and businesses across three markets rely on NEXA for day-to-day finance operations.' },
  ],
};
