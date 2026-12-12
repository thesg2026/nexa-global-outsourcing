import AdminShell from '@/components/AdminNav';

export const metadata = { title: 'NEXA Admin', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-warm"><AdminShell>{children}</AdminShell></div>;
}
