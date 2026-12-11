'use client';

import * as React from 'react';
import Image from 'next/image';
import { Sidebar } from '@/components/layout/Sidebar';
import { User, Settings, LogOut, ChevronDown, Menu } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import { useLang } from '@/context/LangContext';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { AVATAR_PRESETS } from '@/components/ui/AvatarSelector';
import { ThemeLangToggle } from '@/components/ui/ThemeLangToggle';
import { MobileTabBar } from '@/components/layout/MobileTabBar';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const { tr, lang } = useLang();
  const router = useRouter();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);
  const [showUserMenu, setShowUserMenu] = React.useState(false);

  React.useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    const checkMobile = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        const mobile = window.innerWidth < 768;
        setIsMobile(mobile);
        if (mobile) {
          setIsSidebarCollapsed(true);
        }
      }, 50);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => {
      window.removeEventListener('resize', checkMobile);
      clearTimeout(timeoutId);
    };
  }, []);

  // Close user menu on outside click
  React.useEffect(() => {
    if (!showUserMenu) return;
    const handler = () => setShowUserMenu(false);
    window.addEventListener('click', handler);
    return () => window.removeEventListener('click', handler);
  }, [showUserMenu]);

  const handleLogout = async () => {
    await logout();
  };

  const initials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const plan = user?.subscriptionPlan === 'pro' ? tr('sub_plan_pro_name') : user?.subscriptionPlan === 'premium' ? tr('sub_plan_premium_name') : tr('sub_plan_free_name');
  const menuItem = 'flex w-full items-center gap-2.5 px-3 py-2 text-sm text-ink-2 transition-colors hover:bg-sunk hover:text-ink';

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-canvas">
      {isMobile && !isSidebarCollapsed && (
        <div className="fixed inset-0 z-40 bg-black/40" onClick={() => setIsSidebarCollapsed(true)} aria-hidden />
      )}

      <Sidebar
        isCollapsed={isSidebarCollapsed}
        isMobile={isMobile}
        onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      <main
        className={`flex min-h-screen min-w-0 flex-1 flex-col transition-[margin] duration-200 ease-out ${
          isMobile ? 'ml-0 w-full pb-20' : isSidebarCollapsed ? 'ml-[72px]' : 'ml-[232px]'
        }`}
      >
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-canvas/90 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-2">
            {isMobile && (
              <>
                <button
                  type="button"
                  onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                  aria-label={isSidebarCollapsed ? tr('shell_open_menu') : tr('shell_close_menu')}
                  className="grid h-10 w-10 place-items-center rounded-lg text-ink-2 hover:bg-sunk"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <span className="font-semibold tracking-[-0.01em] text-ink">NutriFlow</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <ThemeLangToggle />
            <div className="relative">
              <button
                type="button"
                aria-label={tr('shell_account_menu')}
                aria-expanded={showUserMenu}
                onClick={(e) => { e.stopPropagation(); setShowUserMenu(!showUserMenu); }}
                className="flex items-center gap-2 rounded-full p-1 pr-2 transition-colors hover:bg-sunk"
              >
                <Avatar className="h-8 w-8">
                  {user?.avatarType === 'custom' && user?.avatarUrl ? (
                    <Image src={user.avatarUrl} alt="" width={32} height={32} unoptimized className="h-full w-full rounded-full object-cover" />
                  ) : user?.avatarType === 'preset' && user?.avatarUrl ? (
                    <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-brand-soft">
                      {AVATAR_PRESETS.find(p => p.id === user.avatarUrl)?.render(32)}
                    </div>
                  ) : (
                    <AvatarFallback className="bg-brand-soft text-xs font-semibold text-brand">{initials}</AvatarFallback>
                  )}
                </Avatar>
                <span className="hidden text-sm font-medium text-ink sm:block">{user?.name?.split(' ')[0] || ''}</span>
                <ChevronDown className="hidden h-4 w-4 text-subtle sm:block" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-lg)]">
                  <div className="border-b border-line px-3 py-3">
                    <p className="text-sm font-semibold text-ink">{user?.name}</p>
                    <p className="truncate text-xs text-subtle">{user?.email}</p>
                    <Badge variant="brand" className="mt-2">{plan}</Badge>
                  </div>
                  <div className="py-1">
                    <button type="button" className={menuItem} onClick={(e) => { e.stopPropagation(); setShowUserMenu(false); router.push('/profile'); }}>
                      <User className="h-4 w-4" /> {tr('nav_profile')}
                    </button>
                    <button type="button" className={menuItem} onClick={(e) => { e.stopPropagation(); setShowUserMenu(false); router.push('/settings'); }}>
                      <Settings className="h-4 w-4" /> {tr('nav_settings')}
                    </button>
                  </div>
                  <div className="border-t border-line py-1">
                    <button type="button" className={`${menuItem} hover:text-danger`} onClick={(e) => { e.stopPropagation(); setShowUserMenu(false); handleLogout(); }}>
                      <LogOut className="h-4 w-4" /> {tr('nav_logout')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-8 sm:py-8">{children}</div>

        <footer className="mt-auto border-t border-line px-4 py-6 text-[13px] text-subtle sm:px-8">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-3 sm:flex-row">
            <span>© 2026 NutriFlow</span>
            <nav className="flex gap-6">
              <a href="/terms" className="hover:text-ink">{tr('auth_terms')}</a>
              <a href="/privacy" className="hover:text-ink">{tr('auth_privacy')}</a>
              <a href="/contact" className="hover:text-ink">{tr('common_contact') || (lang === 'en' ? 'Contact' : 'Contacto')}</a>
            </nav>
          </div>
        </footer>
      </main>

      {isMobile && <MobileTabBar />}
    </div>
  );
}

export default DashboardLayout;
