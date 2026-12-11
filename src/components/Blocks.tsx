import Link from 'next/link';
import type { Block } from '@/lib/blocks';

export default function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-4">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'heading': return b.level === 2 ? <h2 key={i} className="pt-4 text-2xl">{b.text}</h2> : <h3 key={i} className="pt-2 text-xl">{b.text}</h3>;
          case 'paragraph': return <p key={i} className="text-ink-soft">{b.text}</p>;
          case 'list': return <ul key={i} className="list-disc space-y-1 pl-5 text-ink-soft">{b.items.map((t) => <li key={t}>{t}</li>)}</ul>;
          case 'note': return <p key={i} className="rounded-lg border-l-4 border-gold bg-gold-100 p-4 text-sm text-navy">{b.text}</p>;
          case 'cta': return <Link key={i} href={b.href} className="btn-gold">{b.label}</Link>;
        }
      })}
    </div>
  );
}
