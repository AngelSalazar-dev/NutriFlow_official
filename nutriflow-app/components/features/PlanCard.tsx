'use client';

import * as React from 'react';
import { Check } from 'lucide-react';
import { useLang } from '@/context/LangContext';
import { SUBSCRIPTION_PLANS } from '@/config/constants';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/cn';

export type PlanId = 'free' | 'premium' | 'pro';

type Key = Parameters<ReturnType<typeof useLang>['tr']>[0];

/** Feature list per plan: the single source for the subscription page and the landing. */
export const PLAN_FEATURES: Record<PlanId, Key[]> = {
  free: ['sub_feature_food_tracking', 'sub_feature_chat_limit', 'sub_feature_exercise_tracking', 'sub_feature_progress_history'],
  premium: ['sub_feature_chat_unlimited', 'sub_feature_photo_logging', 'sub_feature_no_ads', 'sub_feature_expert_articles', 'sub_feature_streaks'],
  pro: ['sub_feature_all_premium', 'sub_feature_ai_training', 'sub_feature_detailed_nutrition', 'sub_feature_wearables', 'sub_feature_unlimited_history', 'sub_feature_priority_support'],
};

const META: Record<PlanId, { name: Key; desc: Key; price: number }> = {
  free: { name: 'sub_plan_free_name', desc: 'sub_plan_free_desc', price: SUBSCRIPTION_PLANS.FREE.price },
  premium: { name: 'sub_plan_premium_name', desc: 'sub_plan_premium_desc', price: SUBSCRIPTION_PLANS.PREMIUM.price },
  pro: { name: 'sub_plan_pro_name', desc: 'sub_plan_pro_desc', price: SUBSCRIPTION_PLANS.PRO.price },
};

interface PlanCardProps {
  planId: PlanId;
  highlighted?: boolean;
  /** The action area (button or link); the caller owns what happens on click. */
  action: React.ReactNode;
  className?: string;
}

export function PlanCard({ planId, highlighted = false, action, className }: PlanCardProps) {
  const { tr } = useLang();
  const m = META[planId];
  return (
    <div
      className={cn(
        'flex flex-col rounded-[var(--radius-panel)] border bg-surface p-7',
        highlighted ? 'border-brand shadow-[0_0_0_1px_var(--brand),0_24px_48px_-24px_rgb(46_125_58/0.35)]' : 'border-line',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-ink">{tr(m.name)}</h3>
        {highlighted && <Badge variant="brand">{tr('sub_most_popular')}</Badge>}
      </div>
      <p className="mt-4 text-[44px] font-semibold leading-none tracking-[-0.03em] text-ink tabular">
        ${m.price === 0 ? '0' : m.price.toFixed(2)}
        {m.price > 0 && <span className="text-[15px] font-normal tracking-normal text-subtle">{tr('lp_per_month')}</span>}
      </p>
      <p className="mt-2 text-sm text-subtle">{tr(m.desc)}</p>
      <ul className="mb-7 mt-6 flex-1 space-y-2.5 text-sm text-ink-2">
        {PLAN_FEATURES[planId].map(k => (
          <li key={k} className="flex gap-2.5">
            <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand text-white"><Check className="h-3 w-3" strokeWidth={3} aria-hidden /></span>
            {tr(k)}
          </li>
        ))}
      </ul>
      {action}
    </div>
  );
}

export default PlanCard;
