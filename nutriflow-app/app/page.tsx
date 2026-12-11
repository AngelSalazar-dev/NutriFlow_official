'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLang } from '@/context/LangContext';
import { ThemeLangToggle } from '@/components/ui/ThemeLangToggle';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { PlanCard, type PlanId } from '@/components/features/PlanCard';

function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`flex items-center gap-2 text-[17px] font-semibold tracking-[-0.01em] ${light ? 'text-white' : 'text-ink'}`}>
      <Image
        src={light ? '/logos/mark-white.png' : '/logos/mark.png'}
        alt=""
        width={28}
        height={28}
        className="h-7 w-7"
      />
      NutriFlow
    </span>
  );
}

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const { tr } = useLang();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const nav = [
    { href: '#features', label: tr('lp_nav_product') },
    { href: '#how', label: tr('lp_nav_coach') },
    { href: '#pricing', label: tr('lp_nav_pricing') },
  ];
  const features = [1, 2, 3, 4].map(n => ({
    title: tr(`lp_f${n}_title` as 'lp_f1_title'),
    body: tr(`lp_f${n}_body` as 'lp_f1_body'),
  }));
  const steps = [1, 2, 3].map(n => ({
    title: tr(`lp_how_${n}_t` as 'lp_how_1_t'),
    body: tr(`lp_how_${n}_b` as 'lp_how_1_b'),
  }));
  const macros = [
    { label: tr('dash_protein'), value: '96 / 140 g', pct: 69, tone: 'brand' as const },
    { label: tr('dash_carbs'), value: '142 / 230 g', pct: 62, tone: 'data' as const },
    { label: tr('dash_fat'), value: '48 / 70 g', pct: 69, tone: 'data2' as const },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Hero */}
      <section className="relative isolate flex min-h-[720px] flex-col overflow-hidden bg-[#111] text-white md:min-h-[760px]">
        <Image
          src="/auth-real-bg.png"
          alt=""
          fill
          preload
          sizes="100vw"
          className="-z-10 object-cover object-[center_60%]"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/.5),rgb(0_0_0/.12)_35%,rgb(0_0_0/.7))] md:bg-[linear-gradient(180deg,rgb(0_0_0/.45),rgb(0_0_0/.05)_35%,rgb(0_0_0/.65))]" />

        <header className="mx-auto flex h-20 w-full max-w-[1160px] items-center gap-10 px-5 md:px-10">
          <Link href="/" aria-label="NutriFlow home"><Logo light /></Link>
          <nav className="hidden gap-7 text-[15px] text-white/85 md:flex">
            {nav.map(n => <a key={n.href} href={n.href} className="transition-colors hover:text-white">{n.label}</a>)}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden md:block"><ThemeLangToggle tone="onDark" /></div>
            {isAuthenticated ? (
              <Button asChild pill size="lg" className="border border-white/40 bg-white/15 text-white backdrop-blur hover:bg-white/25">
                <Link href="/dashboard">{tr('lp_open_app')}</Link>
              </Button>
            ) : (
              <>
                <Link href="/login" className="hidden text-[15px] text-white/90 hover:text-white sm:block">{tr('lp_sign_in')}</Link>
                <Button asChild pill size="lg" className="border border-white/40 bg-white/15 text-white backdrop-blur hover:bg-white/25">
                  <Link href="/register">{tr('lp_sign_up')}</Link>
                </Button>
              </>
            )}
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full text-white md:hidden"
              aria-label={tr('lp_menu')}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(o => !o)}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </header>
        {menuOpen && (
          <nav className="mx-5 rounded-[var(--radius-card)] bg-surface p-2 text-ink shadow-[var(--shadow-lg)] md:hidden">
            {nav.map(n => (
              <a key={n.href} href={n.href} onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-3 text-[15px] hover:bg-sunk">{n.label}</a>
            ))}
            {!isAuthenticated && <Link href="/login" className="block rounded-lg px-3 py-3 text-[15px] hover:bg-sunk">{tr('lp_sign_in')}</Link>}
            <div className="px-3 py-2"><ThemeLangToggle /></div>
          </nav>
        )}

        <div className="mx-auto mt-auto grid w-full max-w-[1160px] items-end gap-10 px-5 pb-12 pt-8 md:grid-cols-[1fr_360px] md:gap-12 md:px-10 md:pb-[72px]">
          <div>
            <h1 className="max-w-[15ch] text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] md:text-[68px]">{tr('lp_hero_title')}</h1>
            <p className="mb-7 mt-5 max-w-[46ch] text-lg leading-relaxed text-white/85 md:text-[19px]">{tr('lp_hero_lead')}</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild pill size="lg"><Link href={isAuthenticated ? '/dashboard' : '/register'}>{tr('lp_cta_start')}</Link></Button>
              <Button asChild pill size="lg" variant="ghost" className="border border-white/50 text-white hover:bg-white/10 hover:text-white">
                <a href="#how">{tr('lp_cta_how')}</a>
              </Button>
            </div>
          </div>

          <figure className="rounded-[18px] bg-white/95 p-5 text-[#111512] shadow-[0_20px_50px_-20px_rgb(0_0_0/.35)]" aria-label={tr('lp_card_example')}>
            <div className="flex justify-between text-[13px] text-[#6B726C]"><span>{tr('lp_card_today')}</span><span>{tr('lp_card_goal')}</span></div>
            <p className="tabular mb-3 mt-1.5 text-[40px] font-semibold leading-none tracking-[-0.02em]">1,420 <span className="text-[15px] font-normal text-[#6B726C]">kcal</span></p>
            <div className="space-y-3 text-[13px] text-[#38403A]">
              {macros.map(m => (
                <div key={m.label}>
                  <div className="flex justify-between"><span>{m.label}</span><span className="tabular">{m.value}</span></div>
                  <Progress value={m.pct} tone={m.tone} className="mt-1.5 bg-[#E4E6E1]" aria-label={m.label} />
                </div>
              ))}
            </div>
            <p className="mt-3.5 border-t border-[#E4E6E1] pt-3 text-[13px] text-[#38403A]">
              <b className="font-semibold text-[#2E7D3A]">Coach ·</b> {tr('lp_card_coach')}
            </p>
          </figure>
        </div>
      </section>

      {/* Feature strip */}
      <section id="features" className="grid scroll-mt-4 border-b border-line sm:grid-cols-2 lg:grid-cols-4">
        {features.map(f => (
          <div key={f.title} className="border-line px-6 py-7 max-lg:border-b sm:odd:border-r lg:border-r lg:last:border-r-0 md:px-8">
            <h2 className="text-[15px] font-semibold tracking-normal">{f.title}</h2>
            <p className="mt-1 text-sm text-subtle">{f.body}</p>
          </div>
        ))}
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-[1160px] scroll-mt-4 px-5 py-20 md:px-10 md:py-28">
        <p className="text-[13px] font-medium text-brand">{tr('lp_how_kicker')}</p>
        <h2 className="mt-3 max-w-[18ch] text-[34px] font-semibold tracking-[-0.03em] md:text-[44px]">{tr('lp_how_title')}</h2>
        <ol className="mt-12 grid gap-8 md:grid-cols-3 md:gap-10">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t border-line pt-6">
              <span className="tabular text-sm text-subtle">0{i + 1}</span>
              <h3 className="mt-3 text-lg font-semibold tracking-[-0.01em]">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-4 border-t border-line bg-sunk">
        <div className="mx-auto max-w-[1160px] px-5 py-20 md:px-10 md:py-24">
          <h2 className="text-[34px] font-semibold tracking-[-0.03em] md:text-[44px]">{tr('lp_pricing_title')}</h2>
          <p className="mt-2 text-subtle">{tr('sub_billing_note')}</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {(['free', 'premium', 'pro'] as PlanId[]).map(id => (
              <PlanCard
                key={id}
                planId={id}
                highlighted={id === 'premium'}
                action={
                  <Button asChild pill size="lg" variant={id === 'premium' ? 'primary' : 'secondary'} className="w-full">
                    <Link href={isAuthenticated ? '/subscription' : '/register'}>
                      {id === 'free' ? tr('lp_cta_start') : id === 'premium' ? tr('sub_upgrade_premium') : tr('sub_get_pro')}
                    </Link>
                  </Button>
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto flex max-w-[1160px] flex-col items-start justify-between gap-6 px-5 py-16 md:flex-row md:items-center md:px-10">
        <h2 className="max-w-[24ch] text-2xl font-semibold tracking-[-0.02em] md:text-[28px]">{tr('lp_final_title')}</h2>
        <Button asChild pill size="lg"><Link href={isAuthenticated ? '/dashboard' : '/register'}>{tr('lp_cta_start')}</Link></Button>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1160px] flex-col items-start justify-between gap-4 px-5 py-8 text-[13px] text-subtle sm:flex-row sm:items-center md:px-10">
          <Logo />
          <nav className="flex gap-6">
            <Link href="/terms" className="hover:text-ink">{tr('auth_terms')}</Link>
            <Link href="/privacy" className="hover:text-ink">{tr('auth_privacy')}</Link>
            <Link href="/contact" className="hover:text-ink">{tr('common_contact') || 'Contact'}</Link>
          </nav>
          <span>{tr('lp_footer_rights')}</span>
        </div>
      </footer>
    </div>
  );
}
