import Link from 'next/link';
import { images } from '@/content/images';
import Picture from '@/components/Picture';
import type { Metadata } from 'next';
import { getResources } from '@/lib/resources';

export const revalidate = 300;
export const metadata: Metadata = { title: 'Resources', description: 'Guides, checklists, sample deliverables and client stories from NEXA.' };

const sections: [string, string][] = [['article', 'Guides and articles'], ['checklist', 'Checklists'], ['sample', 'Sample deliverables'], ['case_study', 'Client stories']];

export default async function Resources() {
  const all = await getResources();
  return (
    <div className="container-x py-14">
      <div className="mb-8"><Picture img={images.resources} priority sizes="(min-width: 1024px) 1024px, 100vw" /></div>
      <h1 className="text-4xl">Resources</h1>
      <p className="mt-3 text-ink-soft"><Link className="underline" href="/resources/faqs">Frequently asked questions</Link></p>
      {all.length === 0 && <p className="mt-8 text-ink-soft">Resources are being prepared and will appear here once published.</p>}
      {sections.map(([kind, title]) => {
        const list = all.filter((r) => r.kind === kind);
        if (!list.length) return null;
        return (
          <section key={kind} className="mt-10"><h2 className="text-2xl">{title}</h2>
            <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{list.map((r) => (
              <li key={r.id} className="card"><h3 className="text-lg"><Link href={`/resources/${r.kind}/${r.slug}`}>{r.title}</Link></h3>{r.summary && <p className="mt-2 text-sm text-ink-soft">{r.summary}</p>}</li>))}</ul>
          </section>
        );
      })}
    </div>
  );
}
