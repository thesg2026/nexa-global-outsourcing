import { notFound } from 'next/navigation';
import { applyRedirect } from '@/lib/redirects';

export const revalidate = 300;

// Lowest-priority route: only reached for paths no other route handles. Applies approved redirects, else 404.
export default async function CatchAll({ params }: { params: Promise<{ slug: string[] }> }) {
  await applyRedirect((await params).slug.join('/'));
  notFound();
}
