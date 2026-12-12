import { images } from '@/content/images';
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
  openGraph: { siteName: 'NEXA', type: 'website', ...(images.og ? { images: [{ url: images.og.src, width: images.og.width, height: images.og.height, alt: images.og.alt }] } : {}) },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks that scripts are running so scroll-reveal styles apply; without it all content stays visible. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
