'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Copy, Check, Share2 } from 'lucide-react';
import { useLang } from '@/context/LangContext';
import { Skeleton } from '@/components/ui/loading';

interface ReferralStats {
  code: string;
  link: string;
  totalReferrals: number;
  rewardedReferrals: number;
}

// Recompensas en días del plan Pro.
const REWARDS = [
  { referrals: 1, days: 3 },
  { referrals: 3, days: 7 },
  { referrals: 5, days: 30 },
  { referrals: 10, days: 0 }, // 0 = de por vida
];

export function ReferralProgram() {
  const { lang } = useLang();
  const es = lang === 'es';
  const rewardLabel = (d: number) => d === 0 ? (es ? 'Pro de por vida' : 'Pro for life') : es ? `${d} días de Pro` : `${d} days of Pro`;
  const [stats, setStats] = React.useState<ReferralStats | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [copied, setCopied] = React.useState(false);
  const [isSharing, setIsSharing] = React.useState(false);

  React.useEffect(() => {
    loadReferralCode();
  }, []);

  const loadReferralCode = async () => {
    try {
      const response = await fetch('/api/referral');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error loading referral code:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (!stats) return;
    try {
      await navigator.clipboard.writeText(stats.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error('Error copying');
    }
  };

  const shareReferral = async () => {
    if (!stats) return;
    setIsSharing(true);
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'NutriFlow',
          text: es ? 'Te invito a NutriFlow. Con mi enlace tienes 3 días de Pro:' : 'Join me on NutriFlow. My link gets you 3 days of Pro:',
          url: stats.link,
        });
      } else {
        copyToClipboard();
      }
    } catch {
      console.error('Error sharing');
    } finally {
      setIsSharing(false);
    }
  };

  const nextRewardIndex = REWARDS.findIndex((r) => r.referrals > (stats?.totalReferrals || 0));
  const nextReward = nextRewardIndex >= 0 ? REWARDS[nextRewardIndex] : null;
  const progress = nextReward ? ((stats?.totalReferrals || 0) / nextReward.referrals) * 100 : 100;

  if (isLoading) return <Skeleton className="h-72 w-full rounded-[var(--radius-panel)]" />;

  return (
    <section className="rounded-[var(--radius-panel)] border border-line bg-surface p-6">
      <h2 className="font-semibold">{es ? 'Invita amigos' : 'Invite friends'}</h2>
      <p className="mt-1 text-sm text-subtle">{es ? 'Cada amigo que se registre con tu enlace te acerca a días de Pro gratis.' : 'Every friend who signs up with your link earns you free days of Pro.'}</p>

      {!stats ? (
        <p className="mt-5 text-sm text-subtle" role="alert">
          {es ? 'No se pudo cargar tu enlace.' : "Couldn't load your link."}{' '}
          <button className="font-medium text-brand hover:underline" onClick={() => { setIsLoading(true); loadReferralCode(); }}>{es ? 'Reintentar' : 'Retry'}</button>
        </p>
      ) : (
        <>
          <div className="mt-5 flex gap-2">
            <code className="min-w-0 flex-1 truncate rounded-[var(--radius-control)] border border-line bg-sunk px-3 py-2.5 text-sm">{stats.link}</code>
            <Button variant="outline" size="icon" onClick={copyToClipboard} aria-label={es ? 'Copiar enlace' : 'Copy link'}>
              {copied ? <Check className="h-4 w-4 text-brand" /> : <Copy className="h-4 w-4" />}
            </Button>
            <Button size="icon" onClick={shareReferral} disabled={isSharing} aria-label={es ? 'Compartir' : 'Share'}>
              <Share2 className="h-4 w-4" />
            </Button>
          </div>

          <dl className="mt-5 grid grid-cols-3 divide-x divide-line rounded-[var(--radius-card)] border border-line text-center">
            {[
              [es ? 'Invitados' : 'Joined', stats.totalReferrals],
              [es ? 'Premiados' : 'Rewarded', stats.rewardedReferrals],
              [es ? 'Pendientes' : 'Pending', stats.totalReferrals - stats.rewardedReferrals],
            ].map(([label, n]) => (
              <div key={label as string} className="py-3">
                <dd className="tabular text-xl font-semibold">{n}</dd>
                <dt className="text-xs text-subtle">{label}</dt>
              </div>
            ))}
          </dl>

          {nextReward ? (
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-ink-2">{es ? 'Siguiente' : 'Next'}: {rewardLabel(nextReward.days)}</span>
                <span className="tabular text-subtle">{stats.totalReferrals}/{nextReward.referrals}</span>
              </div>
              <Progress value={progress} />
            </div>
          ) : (
            <p className="mt-5 text-sm font-medium text-brand">{es ? 'Desbloqueaste todas las recompensas.' : 'You unlocked every reward.'}</p>
          )}

          <ul className="mt-5 space-y-1.5 text-sm">
            {REWARDS.map((r) => (
              <li key={r.referrals} className="flex justify-between">
                <span className={stats.totalReferrals >= r.referrals ? 'text-ink' : 'text-subtle'}>{rewardLabel(r.days)}</span>
                <span className="tabular text-subtle">{r.referrals} {es ? (r.referrals === 1 ? 'amigo' : 'amigos') : (r.referrals === 1 ? 'friend' : 'friends')}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
