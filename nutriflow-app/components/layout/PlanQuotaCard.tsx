'use client';

import * as React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useLang } from '@/context/LangContext';
import { Progress } from '@/components/ui/progress';

export interface ChatLimit {
  allowed: boolean;
  remaining: number;
  limit: number;
  used: number;
  hoursRemaining: number;
}

/** Reads GET /api/chat/limit (response shape owned by that route). */
export function useChatLimit() {
  const [data, setData] = React.useState<ChatLimit | null>(null);
  React.useEffect(() => {
    let alive = true;
    fetch('/api/chat/limit')
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (alive) setData(d); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return data;
}

export function PlanQuotaCard() {
  const { user, isPremium, isPro } = useAuth();
  const { tr } = useLang();
  const limit = useChatLimit();
  if (!user) return null;

  if (isPremium) {
    return (
      <div className="rounded-[var(--radius-control)] border border-line bg-surface p-3 text-[13px]">
        <p className="font-semibold text-ink">{isPro ? tr('quota_plan_max') : tr('quota_plan_pro')}</p>
        <p className="mt-0.5 text-subtle">{tr('quota_unlimited')}</p>
      </div>
    );
  }

  const used = limit?.used ?? 0;
  const max = limit?.limit ?? 15;
  return (
    <div className="rounded-[var(--radius-control)] border border-line bg-surface p-3 text-[13px]">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-ink">{tr('quota_plan_basic')}</span>
        <span className="tabular text-subtle">{limit ? `${used}/${max}` : '–'}</span>
      </div>
      <Progress value={(used / max) * 100} className="my-2" aria-label={tr('quota_coach_messages')} />
      <p className="text-subtle">
        {tr('quota_coach_messages')}
        {limit && limit.used > 0 ? ` · ${tr('quota_resets_in').replace('{h}', String(limit.hoursRemaining))}` : ''}
      </p>
      <Link href="/subscription" className="mt-2 inline-block font-medium text-brand hover:underline">
        {tr('quota_upgrade')}
      </Link>
    </div>
  );
}

export default PlanQuotaCard;
