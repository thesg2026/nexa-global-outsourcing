import Link from 'next/link';
import '../globals.css';

export const metadata = { title: 'NEXA Admin', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-warm">
      <header className="bg-navy text-white">
        <div className="container-x flex h-14 items-center justify-between">
          <Link href="/admin" className="font-serif text-lg">NEXA Admin</Link>
          <nav aria-label="Admin" className="flex gap-4 text-sm">
            <Link href="/admin/leads">Leads</Link><Link href="/admin/applications">Applications</Link>
            <form action="/admin/logout" method="post"><button className="underline">Sign out</button></form>
          </nav>
        </div>
      </header>
      <div className="container-x py-8">{children}</div>
    </div>
  );
}
