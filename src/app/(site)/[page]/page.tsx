import PageHero from '@/components/PageHero';
import { Mail, Info, ShieldCheck, FileText } from 'lucide-react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { defaultPages } from '@/content/pages';
import { loadPage as load } from '@/lib/pages';
import { applyRedirect } from '@/lib/redirects';
import Blocks from '@/components/Blocks';
import { images } from '@/content/images';
import { FeatureGrid, Steps, ProofSection, ProblemSolver } from '@/components/sections';
import { whyNexa, controls, afterEnquiry, problems } from '@/content/details';
import ContactCards from '@/components/ContactCards';
import ContactForm from '@/components/ContactForm';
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
    <div className="container-x py-9 md:py-10"><div className="max-w-3xl">
      <Blocks blocks={p.blocks} /></div>
      {slug === 'about' && <TeamGallery title="How we work" />}
      {slug === 'about' && <ProofSection />}
      {slug === 'about' && <ProblemSolver items={problems} />}
      {slug === 'about' && <FeatureGrid title="Why clients choose NEXA" items={whyNexa} />}
      {slug === 'why-nexa' && <FeatureGrid title="What you can expect" items={controls} cols={4} />}
      {slug === 'contact' && (<div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.2fr]"><div><ContactCards /></div><ContactForm /></div>)}
      {slug === 'contact' && <Steps title="What happens after you enquire" items={afterEnquiry} />}
    </div>
    </>
  );
}
