import { images } from '@/content/images';
import Picture from '@/components/Picture';
import Reveal from '@/components/Reveal';

/** Illustrative working-life photos from src/content/images.ts (`team`). Shows the first `count` that exist. */
export default function TeamGallery({ count = 3, start = 0, title }: { count?: number; start?: number; title?: string }) {
  const list = images.team.slice(start, start + count);
  if (!list.length) return null;
  return (
    <section className="mt-12" aria-label={title ?? 'Working at NEXA'}>
      {title && <h2 className="text-2xl">{title}</h2>}
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {list.map((img, n) => (
          <Reveal key={img!.src} delay={n * 100}><Picture img={img} sizes="(min-width: 640px) 33vw, 100vw" className="aspect-[3/2]" /></Reveal>
        ))}
      </div>
    </section>
  );
}
