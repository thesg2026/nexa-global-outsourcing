import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Img } from '@/content/images';

/** Navy header band for inner pages: breadcrumb, icon, title, intro, optional photo and actions. */
export default function PageHero({ title, intro, eyebrow, icon: Icon, image, crumbs = [], children }: {
  title: string; intro?: string; eyebrow?: string; icon?: LucideIcon; image?: Img | null; crumbs?: [string, string][]; children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-navy text-white">
      <div className="dots absolute inset-0 -z-10 opacity-50" aria-hidden />
      {image && (
        <div className="absolute inset-0 -z-10" aria-hidden>
          <Image src={image.src} alt="" fill sizes="100vw" priority quality={65} className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/50" />
        </div>
      )}
      <div className="container-x py-12 md:py-16">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-4 text-xs text-warm-300">
            <ol className="flex flex-wrap items-center gap-1">
              <li><Link href="/" className="hover:text-gold">Home</Link></li>
              {crumbs.map(([l, h]) => (<li key={h} className="flex items-center gap-1"><ChevronRight size={12} aria-hidden /><Link href={h} className="hover:text-gold">{l}</Link></li>))}
            </ol>
          </nav>
        )}
        <div className="flex items-start gap-4">
          {Icon && <span aria-hidden className="mt-1 hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold text-navy sm:inline-flex"><Icon size={24} /></span>}
          <div className="max-w-3xl">
            {eyebrow && <p className="text-xs font-semibold uppercase tracking-widest text-gold">{eyebrow}</p>}
            <h1 className="mt-1 font-serif text-3xl !text-white md:text-5xl">{title}</h1>
            {intro && <p className="mt-4 max-w-2xl text-lg text-warm-300">{intro}</p>}
            {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
          </div>
        </div>
      </div>
    </section>
  );
}
