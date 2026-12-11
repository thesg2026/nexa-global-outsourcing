import Link from 'next/link';
import AdminNav from '@/components/AdminNav';

export const metadata = { title: 'NEXA Admin', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-warm">
      <header className="bg-navy pt-3 text-white">
        <div className="container-x pb-2"><Link href="/admin" className="font-serif text-lg">NEXA Admin</Link></div>
        <AdminNav />
      </header>
      <div className="container-x py-8">{children}</div>
    </div>
  );
}
