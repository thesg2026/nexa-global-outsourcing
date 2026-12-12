'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Inbox, MessageSquare, Briefcase, FileUser, FileText, Tag, Factory, BookOpen, HelpCircle, Image as ImageIcon, Menu as MenuIcon, CornerUpRight, Settings, Users, History, ShieldCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const ICONS: Record<string, LucideIcon> = { dashboard: LayoutDashboard, leads: Inbox, messages: MessageSquare, vacancies: Briefcase, applications: FileUser, pages: FileText, services: Tag, industries: Factory, resources: BookOpen, faqs: HelpCircle, media: ImageIcon, navigation: MenuIcon, redirects: CornerUpRight, settings: Settings, users: Users, activity: History, security: ShieldCheck };

export default function AdminLink({ href, label, icon }: { href: string; label: string; icon: string }) {
  const path = usePathname();
  const on = href === '/admin' ? path === '/admin' : path.startsWith(href);
  const Icon = ICONS[icon] ?? FileText;
  return (
    <Link href={href} aria-current={on ? 'page' : undefined}
      className={`flex min-h-10 items-center gap-2.5 rounded-lg px-3 text-sm transition-colors ${on ? 'bg-gold text-navy font-semibold' : 'text-warm-300 hover:bg-white/10 hover:text-white'}`}>
      <Icon size={16} aria-hidden />{label}
    </Link>
  );
}
