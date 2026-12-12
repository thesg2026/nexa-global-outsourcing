'use client';
import Image from 'next/image';
import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { softwares } from '@/content/softwares';

/** Two rows of software logos drifting in opposite directions. Pauses on hover or with the button, and sits still for reduced motion. */
export default function SoftwareMarquee() {
  const [paused, setPaused] = useState(false);
  const half = Math.ceil(softwares.length / 2);
  const rows = [softwares.slice(0, half), softwares.slice(half)];
  return (
    <section aria-labelledby="sw-h" className={paused ? 'is-paused' : ''}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="sw-h" className="text-3xl !text-white">Software we work in</h2>
          <span aria-hidden className="mt-3 block h-1 w-12 rounded bg-gold" />
          <p className="mt-3 text-warm-300">We work inside the tools you already use, so you keep your accounts, your data and your history.</p>
        </div>
        <button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 px-4 text-sm text-white hover:border-gold hover:text-gold">
          {paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}{paused ? 'Play' : 'Pause'} scrolling
        </button>
      </div>
      <div className="mt-8 space-y-4">
        {rows.map((row, r) => (
          <div key={r} className="marquee relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
            <ul className={`marquee-track ${r % 2 ? 'marquee-rev' : ''}`}>
              {[...row, ...row].map((s, n) => (
                <li key={`${s.name}-${n}`} aria-hidden={n >= row.length || undefined} className={`flex h-20 w-44 shrink-0 items-center gap-3 rounded-2xl bg-white px-4 shadow-card ${n >= row.length ? 'marquee-dup' : ''}`}>
                  <Image src={`/images/softwares/${s.file}`} alt="" width={40} height={40} className="h-10 w-10 shrink-0 object-contain" />
                  <span className="text-sm font-semibold text-navy">{s.name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-5 text-xs text-warm-300">Product names and logos are trademarks of their respective owners. NEXA is not affiliated with or endorsed by them. Tell us what you use and we will confirm support in your quote.</p>
    </section>
  );
}
