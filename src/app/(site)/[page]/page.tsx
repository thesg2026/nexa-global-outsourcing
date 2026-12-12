import PageHero from '@/components/PageHero';
import { Mail, Info, ShieldCheck, FileText } from 'lucide-react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { defaultPages } from '@/content/pages';
import { loadPage as load } from '@/lib/pages';
import { applyRedirect } from '@/lib/redirects';
import Blocks from '@/components/Blocks';
import { images } from '@/content/images';
import TeamGallery from '@/components/TeamGallery';

export const revalidate = 300;
export const generateStaticParams = () => Object.keys(defaultPages).filter((p) => p !== 'home').map((page) => ({ page }));

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const slug = (await params).page;
  const p = slug === 'home' ? null : await load(slug);
  return p ? { title: p.title, description: p.description, alternates: { canonical: `/${(await params).page}` } } : {};
}

export default async function StaticPage({ params }: { params: Promise<{ page: string }> }) {
  const slug = (await params).page;
  const p = slug === 'home' ? null : await load(slug);
  if (!p) { await applyRedirect(slug); notFound(); }
  return (
    <>
      <PageHero title={p.title} eyebrow={slug === 'about' ? 'About' : slug === 'contact' ? 'Contact' : undefined} icon={slug === 'contact' ? Mail : slug === 'about' ? Info : slug === 'why-nexa' ? ShieldCheck : FileText} image={slug === 'about' ? images.about : slug === 'contact' ? images.contact : null} />
    <div className="container-x max-w-3xl py-14">
      <Blocks blocks={p.blocks} />
      {slug === 'about' && <TeamGallery title="How we work" />}
    </div>
    </>
  );
}
