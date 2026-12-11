'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLang } from '@/context/LangContext';
import { cn } from '@/lib/cn';
import {
  LayoutGrid, Utensils, Dumbbell, MessageCircle, FileText, LineChart,
  User, CreditCard, Settings, LogOut, PanelLeftClose, PanelLeftOpen,
} from 'lucide-react';
import { NotificationBell } from './NotificationBell';
import { PlanQuotaCard } from './PlanQuotaCard';

type NavItem = { href: string; labelKey: 'nav_dashboard' | 'nav_food' | 'nav_exercise' | 'nav_chat' | 'nav_history' | 'nav_articles' | 'nav_profile' | 'nav_subscription' | 'nav_settings'; icon: typeof LayoutGrid };

const mainItems: NavItem[] = [
  { href: '/dashboard', labelKey: 'nav_dashboard', icon: LayoutGrid },
  { href: '/food-log', labelKey: 'nav_food', icon: Utensils },
  { href: '/exercise', labelKey: 'nav_exercise', icon: Dumbbell },
  { href: '/chat', labelKey: 'nav_chat', icon: MessageCircle },
  { href: '/history', labelKey: 'nav_history', icon: LineChart },
  { href: '/articles', labelKey: 'nav_articles', icon: FileText },
];
const accountItems: NavItem[] = [
  { href: '/profile', labelKey: 'nav_profile', icon: User },
  { href: '/subscription', labelKey: 'nav_subscription', icon: CreditCard },
  { href: '/settings', labelKey: 'nav_settings', icon: Settings },
];

interface SidebarProps {
  isCollapsed?: boolean;
  isMobile?: boolean;
  onToggle?: () => void;
}

export function Sidebar({ isCollapsed = false, isMobile = false, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const { tr } = useLang();
  const compact = isCollapsed && !isMobile;

  const NavLink = ({ href, labelKey, icon: Icon }: NavItem) => {
    const active = pathname === href || pathname.startsWith(href + '/');
    return (
      <Link
        href={href}
        title={compact ? tr(labelKey) : undefined}
        aria-current={active ? 'page' : undefined}
        onClick={isMobile ? onToggle : undefined}
        className={cn(
          'flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-sm transition-colors duration-150',
          compact && 'justify-center px-0',
          active
            ? 'bg-surface font-medium text-ink shadow-[0_0_0_1px_var(--line)]'
            : 'text-ink-2 hover:bg-surface/70 hover:text-ink'
        )}
      >
        <Icon className="h-4 w-4 shrink-0 opacity-80" strokeWidth={1.7} aria-hidden />
        {!compact && <span className="truncate">{tr(labelKey)}</span>}
      </Link>
    );
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-50 flex h-screen flex-col border-r border-line bg-sunk transition-[width,transform] duration-200 ease-out',
        isMobile ? (isCollapsed ? '-translate-x-full w-64' : 'translate-x-0 w-64') : compact ? 'w-[72px]' : 'w-[232px]'
      )}
    >
      <div className={cn('flex h-16 shrink-0 items-center px-4', compact ? 'justify-center' : 'justify-between')}>
        {!compact && (
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold tracking-[-0.01em] text-ink">
            <Image src="/logos/mark.png" alt="" width={28} height={28} className="h-7 w-7" />
            NutriFlow
          </Link>
        )}
        <div className="flex items-center gap-0.5">
          {!compact && <NotificationBell />}
          <button
            type="button"
            onClick={onToggle}
            aria-label={isCollapsed ? tr('shell_open_menu') : tr('shell_close_menu')}
            className="grid h-8 w-8 place-items-center rounded-md text-subtle hover:bg-surface hover:text-ink"
          >
            {isCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-3" aria-label="Main">
        <div className="space-y-0.5">{mainItems.map(i => <NavLink key={i.href} {...i} />)}</div>
        {!compact && <p className="px-2.5 pb-1.5 pt-5 text-xs text-subtle">{tr('shell_account')}</p>}
        {compact && <div className="my-3 border-t border-line" />}
        <div className="space-y-0.5">
          {accountItems.map(i => <NavLink key={i.href} {...i} />)}
          <button
            type="button"
            onClick={() => logout()}
            title={compact ? tr('nav_logout') : undefined}
            className={cn('flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-sm text-ink-2 transition-colors hover:bg-surface/70 hover:text-danger', compact && 'justify-center px-0')}
          >
            <LogOut className="h-4 w-4 opacity-80" strokeWidth={1.7} aria-hidden />
            {!compact && tr('nav_logout')}
          </button>
        </div>
      </nav>

      {!compact && <div className="p-3"><PlanQuotaCard /></div>}
    </aside>
  );
}

export default Sidebar;
