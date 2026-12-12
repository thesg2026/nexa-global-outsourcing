import Image from 'next/image';
import type { Img } from '@/content/images';

/**
 * Shows the photograph for a slot, or `fallback` (an illustration or nothing) when no photo has been added yet.
 * Pass `priority` for the single image above the fold so it loads first.
 */
export default function Picture({ img, fallback = null, className = '', sizes = '(min-width: 1024px) 50vw, 100vw', priority = false }: {
  img: Img; fallback?: React.ReactNode; className?: string; sizes?: string; priority?: boolean;
}) {
  if (!img) return <>{fallback}</>;
  return (
    <Image src={img.src} alt={img.alt} width={img.width} height={img.height} sizes={sizes} priority={priority}
      className={`h-auto w-full rounded-card object-cover shadow-card ${className}`} />
  );
}
