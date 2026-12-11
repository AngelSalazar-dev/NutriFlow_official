'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ThemeLangToggle } from '@/components/ui/ThemeLangToggle';
import { useLang } from '@/context/LangContext';

interface AuthShellProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  const { lang } = useLang();
  const caption =
    lang === 'es'
      ? 'Calorías, macros y entrenamientos en un solo lugar, con un coach que conoce tu día.'
      : 'Calories, macros and workouts in one place, with a coach that knows your day.';

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      <aside className="relative hidden md:block md:w-[46%] lg:w-1/2">
        <Image src="/auth-real-bg.png" alt="" fill sizes="50vw" className="object-cover" preload />
        <div className="absolute inset-0 bg-sunk" />
        <Link href="/" className="absolute left-8 top-8 inline-flex items-center gap-2 text-white">
          <Image src="/logos/mark-white.png" alt="" width={28} height={28} />
          <span className="text-lg font-semibold tracking-tight">NutriFlow</span>
        </Link>
        <p className="absolute bottom-10 left-8 right-8 max-w-md text-xl font-medium leading-snug text-white">
          {caption}
        </p>
      </aside>

      <main className="flex flex-1 flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 md:invisible">
            <Image src="/logos/mark.png" alt="" width={28} height={28} />
            <span className="text-lg font-semibold tracking-tight">NutriFlow</span>
          </Link>
          <ThemeLangToggle />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          {title && <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>}
          {subtitle && <p className="mt-2 text-subtle">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

export function AuthAlert({ children, tone = 'danger' }: { children: React.ReactNode; tone?: 'danger' | 'warn' }) {
  return (
    <div
      role="alert"
      className={
        'mb-5 rounded-[var(--radius-control)] border px-4 py-3 text-sm ' +
        (tone === 'danger'
          ? 'border-danger/30 bg-danger/5 text-danger'
          : 'border-amber-300/50 bg-amber-50 text-amber-900 dark:bg-amber-950/30 dark:text-amber-300')
      }
    >
      {children}
    </div>
  );
}
