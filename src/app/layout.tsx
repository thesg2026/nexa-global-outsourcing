import type { Metadata } from 'next';
import { Fraunces, Inter } from 'next/font/google';
import './globals.css';
import { SITE } from '@/lib/site';

const serif = Fraunces({ subsets: ['latin'], variable: '--font-serif', display: 'swap' });
const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'NEXA | Outsourced accounting and finance partner', template: '%s | NEXA' },
  description: 'Outsourced bookkeeping, payroll support, month-end reporting and CFO support for businesses and accounting firms, delivered from Nepal.',
  openGraph: { siteName: 'NEXA', type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
