'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLang } from '@/context/LangContext';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/loading';
import dynamic from 'next/dynamic';

const WeeklyChart = dynamic(() => import('@/components/features/WeeklyChart'), {
  ssr: false,
  loading: () => <div className="h-[300px] w-full skeleton rounded-[var(--radius-card)]" />
});

interface TodayStats {
  caloriesConsumed: number;
  caloriesBurned: number;
  protein: number;
  carbs: number;
  fat: number;
  waterMl: number;
}

interface MacroData {
  current: number;
  target: number;
  label: string;
}

interface DashboardData {
  stats: TodayStats | null;
  mealCount: number;
  exerciseSessions: number;
  macros: {
    protein: MacroData;
    carbs: MacroData;
    fat: MacroData;
  };
  weeklyChart: { name: string; consumed: number; burned: number }[];
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-36 w-full" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-80 lg:col-span-2" />
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const { tr, lang } = useLang();
  const router = useRouter();
  const [dashboardData, setDashboardData] = React.useState<DashboardData | null>(null);
  const [isStatsLoading, setIsStatsLoading] = React.useState(true);
  const [refreshKey, setRefreshKey] = React.useState(0);

  React.useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  // Refresh dashboard when user navigates back (visibility change)
  React.useEffect(() => {
    const handler = () => {
      if (document.visibilityState === 'visible') {
        setRefreshKey(k => k + 1);
      }
    };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, []);

  React.useEffect(() => {
    if (!user) return;

    async function loadDashboardData() {
      setIsStatsLoading(true);
      try {
        const [statsRes, foodRes, hydrationRes, exerciseRes, weeklyRes] = await Promise.all([
          fetch('/api/stats/today', { credentials: 'include' }),
          fetch('/api/food/today', { credentials: 'include' }),
          fetch('/api/hydration/today', { credentials: 'include' }),
          fetch('/api/exercise/log', { credentials: 'include' }),
          fetch('/api/stats/weekly', { credentials: 'include' }),
        ]);

        const statsOk = statsRes.ok;
        const foodOk = foodRes.ok;
        const hydrationOk = hydrationRes.ok;
        const exerciseOk = exerciseRes.ok;
        const weeklyOk = weeklyRes.ok;

        const stats = statsOk ? await statsRes.json() : null;
        const foodData = foodOk ? await foodRes.json() : null;
        const hydrationData = hydrationOk ? await hydrationRes.json() : null;
        const exerciseData = exerciseOk ? await exerciseRes.json() : null;
        const weeklyData = weeklyOk ? await weeklyRes.json() : null;

        const todayStats = stats?.stats || null;
        const mealCount = foodData?.count || 0;
        const exerciseSessions = exerciseData?.logs?.length || 0;

        // Calculate macro targets from user profile
        const calorieGoal = user?.calorieGoal || 2000;
        const macroTargets = {
          protein: { current: todayStats?.protein || 0, target: Math.round((calorieGoal * 0.3) / 4), label: tr('dash_protein') },
          carbs: { current: todayStats?.carbs || 0, target: Math.round((calorieGoal * 0.45) / 4), label: tr('dash_carbs') },
          fat: { current: todayStats?.fat || 0, target: Math.round((calorieGoal * 0.25) / 9), label: tr('dash_fat') },
        };

        setDashboardData({
          stats: todayStats,
          mealCount,
          exerciseSessions,
          macros: macroTargets,
          weeklyChart: weeklyData?.weekly || [],
        });
      } catch (err) {
        console.error('[DASHBOARD] Error loading dashboard data:', err);
        setDashboardData({
          stats: null,
          mealCount: 0,
          exerciseSessions: 0,
          macros: {
            protein: { current: 0, target: 0, label: tr('dash_protein') },
            carbs: { current: 0, target: 0, label: tr('dash_carbs') },
            fat: { current: 0, target: 0, label: tr('dash_fat') },
          },
          weeklyChart: [],
        });
      } finally {
        setIsStatsLoading(false);
      }
    }

    loadDashboardData();
  }, [user, refreshKey]);

  if (isLoading || !user) {
    return <DashboardSkeleton />;
  }

  const calorieGoal = user.calorieGoal || 2000;
  const caloriesConsumed = dashboardData?.stats?.caloriesConsumed || 0;
  const caloriesBurned = dashboardData?.stats?.caloriesBurned || 0;
  const waterMl = dashboardData?.stats?.waterMl || 0;
  const mealCount = dashboardData?.mealCount || 0;
  const exerciseSessions = dashboardData?.exerciseSessions || 0;
  const macros = dashboardData?.macros || {
    protein: { current: 0, target: 0, label: tr('dash_protein') },
    carbs: { current: 0, target: 0, label: tr('dash_carbs') },
    fat: { current: 0, target: 0, label: tr('dash_fat') },
  };
  const weeklyChart = dashboardData?.weeklyChart || [];

  const calorieProgress = calorieGoal > 0 ? Math.min(Math.round((caloriesConsumed / calorieGoal) * 100), 100) : 0;
  const waterProgress = Math.min(Math.round((waterMl / 2500) * 100), 100);
  const mealProgress = Math.min(Math.round((mealCount / 4) * 100), 100);
  const exerciseProgress = exerciseSessions > 0 ? 100 : 0;

  const handleRefresh = () => setRefreshKey(k => k + 1);

  const today = new Date().toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const fmt = (n: number) => Math.round(n).toLocaleString(lang === 'es' ? 'es-ES' : 'en-US');
  const caloriesLeft = Math.max(calorieGoal - caloriesConsumed, 0);
  const proteinLeft = Math.max(macros.protein.target - macros.protein.current, 0);
  const hasWeekly = weeklyChart.some(d => d.consumed > 0 || d.burned > 0);
  const es = lang === 'es';

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{tr('nav_dashboard')}</h1>
          <p className="mt-1 text-subtle first-letter:uppercase">{today}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={handleRefresh} aria-label={es ? 'Actualizar' : 'Refresh'} disabled={isStatsLoading}>
            <RefreshCw className={'h-4 w-4' + (isStatsLoading ? ' animate-spin' : '')} />
          </Button>
          <Button asChild pill><Link href="/food-log">{es ? 'Registrar comida' : 'Log a meal'}</Link></Button>
        </div>
      </header>

      <section className="grid grid-cols-2 overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface lg:grid-cols-4" aria-label={es ? 'Resumen de hoy' : 'Today at a glance'}>
        <Stat label={tr('dash_calories')} value={fmt(caloriesConsumed)} unit={`/ ${fmt(calorieGoal)}`} progress={calorieProgress} tone="brand"
          note={es ? `${fmt(caloriesLeft)} kcal restantes` : `${fmt(caloriesLeft)} kcal left`} />
        <Stat label={tr('dash_protein')} value={fmt(macros.protein.current)} unit={`/ ${fmt(macros.protein.target)} g`}
          progress={macros.protein.target ? Math.min(100, (macros.protein.current / macros.protein.target) * 100) : 0} tone="data"
          note={es ? `faltan ${fmt(proteinLeft)} g` : `${fmt(proteinLeft)} g to go`} />
        <Stat label={tr('nav_exercise')} value={fmt(caloriesBurned)} unit="kcal" progress={exerciseProgress} tone="data2"
          note={exerciseSessions > 0 ? (es ? `${exerciseSessions} sesiones` : `${exerciseSessions} session${exerciseSessions === 1 ? '' : 's'}`) : (es ? 'Sin entrenamientos hoy' : 'No workouts yet')} />
        <Stat label={tr('dash_water')} value={(waterMl / 1000).toFixed(1)} unit="/ 2.5 L" progress={waterProgress} tone="data"
          note={es ? `${mealCount} comidas registradas` : `${mealCount} meal${mealCount === 1 ? '' : 's'} logged`} />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-[var(--radius-panel)] border border-line bg-surface p-6 lg:col-span-2">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">{tr('dash_weekly')}</h2>
            {hasWeekly && (
              <div className="flex gap-4 text-xs text-subtle">
                <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-brand" />{es ? 'Consumidas' : 'Eaten'}</span>
                <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-data" />{es ? 'Quemadas' : 'Burned'}</span>
              </div>
            )}
          </div>
          <p className="mt-1 text-sm text-subtle">{tr('dash_weekly_subtitle')}</p>
          <div className="mt-6 h-[260px]">
            {isStatsLoading ? <Skeleton className="h-full w-full" /> : hasWeekly ? <WeeklyChart data={weeklyChart} /> : (
              <div className="grid h-full place-items-center rounded-[var(--radius-card)] bg-sunk text-center">
                <div>
                  <p className="text-sm font-medium">{tr('dash_no_weekly_data')}</p>
                  <p className="mt-1 text-sm text-subtle">{tr('dash_no_weekly_data_desc')}</p>
                  <Link href="/food-log" className="mt-3 inline-block text-sm font-medium text-brand hover:underline">{tr('dash_register_food')}</Link>
                </div>
              </div>
            )}
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-[var(--radius-panel)] border border-line bg-surface p-6">
            <h2 className="font-semibold">{tr('dash_macros')}</h2>
            <ul className="mt-5 space-y-4">
              {(['protein', 'carbs', 'fat'] as const).map((k, i) => {
                const m = macros[k];
                const pct = m.target ? Math.min(100, (m.current / m.target) * 100) : 0;
                return (
                  <li key={k}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="text-ink-2">{m.label}</span>
                      <span className="tabular text-subtle"><span className="text-ink">{fmt(m.current)}</span> / {fmt(m.target)} g</span>
                    </div>
                    <Progress value={pct} tone={(['data', 'brand', 'data2'] as const)[i]} />
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="rounded-[var(--radius-panel)] border border-line bg-surface p-6">
            <div className="flex items-baseline justify-between">
              <h2 className="font-semibold">{tr('nav_chat')}</h2>
              <span className="text-xs text-subtle">Gemini</span>
            </div>
            <p className="mt-3 text-sm text-ink-2">
              {es
                ? `Te quedan ${fmt(caloriesLeft)} kcal y ${fmt(proteinLeft)} g de proteína. Pregúntale al coach qué cenar.`
                : `You have ${fmt(caloriesLeft)} kcal and ${fmt(proteinLeft)} g of protein left. Ask the coach what to eat next.`}
            </p>
            <Button asChild variant="outline" className="mt-4 w-full"><Link href="/chat">{es ? 'Abrir coach' : 'Open coach'}</Link></Button>
          </section>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, unit, progress, tone, note }: { label: string; value: string; unit: string; progress: number; tone: 'brand' | 'data' | 'data2'; note: string }) {
  return (
    <div className="border-line p-5 [&:nth-child(odd)]:border-r [&:nth-child(-n+2)]:border-b lg:border-b-0 lg:border-r lg:last:border-r-0 sm:p-6">
      <p className="text-sm text-subtle">{label}</p>
      <p className="mt-2 tabular"><span className="text-3xl font-semibold tracking-tight sm:text-4xl">{value}</span> <span className="text-sm text-subtle">{unit}</span></p>
      <Progress value={progress} tone={tone} className="mt-4" />
      <p className="mt-3 text-sm text-subtle">{note}</p>
    </div>
  );
}
