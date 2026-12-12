'use client';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';

type Slide = { src: string; width: number; height: number };

/**
 * Full-bleed hero with background photographs that cross-fade one after another.
 * - Respects prefers-reduced-motion (stays on the first image, no zoom).
 * - Pauses on hover/focus and has a visible Pause button (WCAG 2.2.2).
 * - Photos are decorative; the headline in `children` carries the meaning.
 */
export default function HeroSlideshow({ slides, children, interval = 6500, className = '' }: { slides: Slide[]; children: React.ReactNode; interval?: number; className?: string }) {
  const [idx, setIdx] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const set = () => setReduced(mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, []);

  const running = slides.length > 1 && !reduced && !userPaused && !hover;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), interval);
    return () => clearInterval(t);
  }, [running, slides.length, interval]);

  return (
    <section className={`relative isolate overflow-hidden bg-navy text-white ${className}`} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
      <div className="absolute inset-0 -z-10" aria-hidden>
        {slides.map((s, n) => (
          <Image key={s.src} src={s.src} alt="" fill sizes="100vw" priority={n === 0} quality={70}
            className={`hero-slide object-cover object-[70%_center] md:object-center ${n === idx ? 'is-active opacity-100' : 'opacity-0'}`} />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-navy/95 via-navy/75 to-navy/35" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-navy/70 to-transparent" />
      </div>
      {children}
      {slides.length > 1 && (
        <div className="container-x pointer-events-none absolute inset-x-0 bottom-4 flex items-center justify-end gap-1">
          <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-navy/60 px-2 backdrop-blur">
            <button type="button" onClick={() => setUserPaused(!userPaused)} aria-label={userPaused ? 'Play background images' : 'Pause background images'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white hover:text-gold">
              {userPaused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
            </button>
            {slides.map((s, n) => (
              <button key={s.src} type="button" onClick={() => setIdx(n)} aria-label={`Show background image ${n + 1} of ${slides.length}`} aria-current={n === idx}
                className="group inline-flex h-11 w-5 items-center justify-center">
                <span className={`block h-2 rounded-full transition-all ${n === idx ? 'w-5 bg-gold' : 'w-2 bg-white/60 group-hover:bg-white'}`} />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
