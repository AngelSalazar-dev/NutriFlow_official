'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Utensils, MessageCircle, BarChart3, User } from 'lucide-react';
import { useLang } from '@/context/LangContext';
import { cn } from '@/lib/cn';

const tabs = [
  { href: '/dashboard', key: 'tab_today', icon: Home },
  { href: '/food-log', key: 'tab_meals', icon: Utensils },
  { href: '/chat', key: 'tab_coach', icon: MessageCircle },
  { href: '/history', key: 'tab_progress', icon: BarChart3 },
  { href: '/profile', key: 'tab_account', icon: User },
] as const;

/** Bottom navigation shown below 768px in place of the sidebar. */
export function MobileTabBar() {
  const pathname = usePathname();
  const { tr } = useLang();
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-surface/95 backdrop-blur md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {tabs.map(({ href, key, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + '/');
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn('flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px]', active ? 'font-semibold text-brand' : 'text-subtle')}
          >
            <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.7} aria-hidden />
            {tr(key)}
          </Link>
        );
      })}
    </nav>
  );
}

export default MobileTabBar;
