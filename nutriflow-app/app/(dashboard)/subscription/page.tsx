'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLang } from '@/context/LangContext';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Crown, Sparkles, Zap, Gift, Users, Shield, CreditCard, Clock, Calendar, AlertCircle, ArrowRight, TrendingUp, Receipt, Download, XCircle, Loader2, X } from 'lucide-react';
import { PromoCodeRedeemer } from '@/components/features/PromoCodeRedeemer';
import { ReferralProgram } from '@/components/features/ReferralProgram';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/cn';
import { PlanCard, type PlanId } from '@/components/features/PlanCard';
import { CheckoutModal } from '@/components/features/CheckoutModal';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

// No longer needed inline, moved to CheckoutModal

export default function SubscriptionPage() {
  const router = useRouter();
  const { user, isPremium, isPro } = useAuth();
  const { tr, lang } = useLang();

  // Helper to map plan IDs to translated names
  const getPlanName = (planId: string) => {
    const planMap: Record<string, string> = {
      free: tr('sub_plan_free_name'),
      premium: tr('sub_plan_premium_name'),
      pro: tr('sub_plan_pro_name'),
    };
    return planMap[planId] || planId;
  };

  const PLANS = [
    {
      id: 'free',
      name: tr('sub_plan_free_name') || 'Basic',
      price: 0,
      description: tr('sub_plan_free_desc') || 'Ideal para comenzar',
      features: [
        'sub_feature_food_tracking',
        'sub_feature_chat_limit',
        'sub_feature_exercise_tracking',
        'sub_feature_progress_history',
      ].map(k => tr(k as keyof typeof import('@/lib/translations').default.en) || k),
      cta: tr('sub_current_plan') || 'Plan actual',
      highlighted: false,
      icon: null,
    },
    {
      id: 'premium',
      name: tr('sub_plan_premium_name') || 'Pro',
      price: 9.99,
      description: tr('sub_plan_premium_desc') || 'Para usuarios comprometidos',
      features: [
        'sub_feature_chat_unlimited',
        'sub_feature_photo_logging',
        'sub_feature_no_ads',
        'sub_feature_expert_articles',
        'sub_feature_streaks',
      ].map(k => tr(k as keyof typeof import('@/lib/translations').default.en) || k),
      cta: tr('sub_upgrade_premium') || 'Actualizar a Premium',
      highlighted: true,
      icon: Crown,
    },
    {
      id: 'pro',
      name: tr('sub_plan_pro_name') || 'Max',
      price: 19.99,
      description: tr('sub_plan_pro_desc') || 'Para atletas y deportistas',
      features: [
        'sub_feature_all_premium',
        'sub_feature_ai_training',
        'sub_feature_detailed_nutrition',
        'sub_feature_wearables',
        'sub_feature_unlimited_history',
        'sub_feature_priority_support',
      ].map(k => tr(k as keyof typeof import('@/lib/translations').default.en) || k),
      cta: tr('sub_get_pro') || 'Obtener Pro',
      highlighted: false,
      icon: Sparkles,
    },
  ];

  const [isLoading, setIsLoading] = React.useState<string | null>(null);
  const [subData, setSubData] = React.useState<any>(null);
  const [subLoading, setSubLoading] = React.useState(true);
  const [isCanceling, setIsCanceling] = React.useState(false);

  React.useEffect(() => {
    loadSubscriptionData();
  }, []);

  const loadSubscriptionData = async () => {
    setSubLoading(true);
    try {
      const res = await fetch('/api/subscriptions/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setSubData(data);
      }
    } catch (error) {
      console.error('[SUB] Error loading:', error);
    } finally {
      setSubLoading(false);
    }
  };

  const currentPlan = (user?.subscriptionPlan || 'free') as string;
  const [selectedPlan, setSelectedPlan] = React.useState<string | null>(null);
  const [paymentSuccess, setPaymentSuccess] = React.useState(false);
  const [paymentError, setPaymentError] = React.useState<string | null>(null);
  const [cancelSuccess, setCancelSuccess] = React.useState(false);
  const [planChangeConfirm, setPlanChangeConfirm] = React.useState<{ show: boolean; newPlan: string; isUpgrade: boolean } | null>(null);
  const [isProcessingChange, setIsProcessingChange] = React.useState(false);
  const [checkoutModal, setCheckoutModal] = React.useState<{ isOpen: boolean; planId: string; planName: string; price: number } | null>(null);
  const [isSupportOpen, setIsSupportOpen] = React.useState(false);
  const [supportLoading, setSupportLoading] = React.useState(false);
  const [supportData, setSupportData] = React.useState({ subject: '', message: '' });

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportData.message) return;
    setSupportLoading(true);
    try {
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supportData),
        credentials: 'include',
      });
      if (res.ok) {
        setIsSupportOpen(false);
        setSupportData({ subject: '', message: '' });
        alert(lang === 'en' ? 'Ticket submitted! We will contact you soon.' : '¡Ticket enviado! Te contactaremos pronto.');
      }
    } catch (error) {
      console.error('[SUPPORT] Error:', error);
    } finally {
      setSupportLoading(false);
    }
  };

  const handlePlanSelect = async (planId: string) => {
    // If user already has a paid plan, show confirmation dialog
    if (currentPlan !== 'free' && currentPlan !== planId) {
      const isUpgrade = (currentPlan === 'premium' && planId === 'pro') || 
                        (currentPlan === 'free' && (planId === 'premium' || planId === 'pro'));
      setPlanChangeConfirm({ show: true, newPlan: planId, isUpgrade });
      return;
    }
    // Otherwise, proceed directly to payment
    // Otherwise, proceed directly to checkout modal
    const plan = PLANS.find(p => p.id === planId);
    if (plan) {
      setCheckoutModal({
        isOpen: true,
        planId: plan.id,
        planName: plan.name,
        price: plan.price
      });
    }
  };

  const confirmPlanChange = async () => {
    if (!planChangeConfirm) return;
    setIsProcessingChange(true);
    
    try {
      // First, cancel existing subscription if active
      if (subData?.subscription?.status === 'active') {
        await fetch('/api/subscriptions/cancel', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
      }
      
      // Then select the new plan
      setSelectedPlan(planChangeConfirm.newPlan);
      setPlanChangeConfirm(null);
    } catch (error) {
      console.error('[SUB] Plan change error:', error);
    } finally {
      setIsProcessingChange(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!confirm(tr('set_acc_delete_confirm') || '¿Confirmar cancelación?')) return;
    setIsCanceling(true);
    try {
      const res = await fetch('/api/subscriptions/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (res.ok) {
        setCancelSuccess(true);
        loadSubscriptionData();
        setTimeout(() => setCancelSuccess(false), 5000);
      }
    } catch (error) {
      console.error('[SUB] Cancel error:', error);
    } finally {
      setIsCanceling(false);
    }
  };

  return (
          <div className="space-y-8">
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">
            {tr('nav_subscription') || 'Suscripción'}
          </h1>
          <p className="text-subtle">
            {lang === 'es' ? 'Elige el plan que encaja con tu ritmo.' : 'Pick the plan that fits how you train and eat.'}
          </p>
        </div>

        {/* Info Feedback */}
        {(paymentSuccess || paymentError) && (
          <div className={cn(
            "p-5 rounded-[var(--radius-panel)] border-2 shadow-sm animate-in zoom-in-95 fade-in duration-300",
            paymentSuccess ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800/50" : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800/50"
          )}>
            <div className="flex items-center gap-4">
              <div className={cn("p-2.5 rounded-[var(--radius-card)]", paymentSuccess ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600" : "bg-red-100 dark:bg-red-900/30 text-red-600")}>
                {paymentSuccess ? <Check className="h-6 w-6" /> : <AlertCircle className="h-6 w-6" />}
              </div>
              <div className="flex-1">
                <p className={cn("text-base font-semibold tracking-tight", paymentSuccess ? "text-emerald-900 dark:text-emerald-100" : "text-red-900 dark:text-red-100")}>
                  {paymentSuccess ? (tr('sub_paypal_verify') || '¡Plan activado!') : (tr('sub_paypal_error') || 'Error en el pago')}
                </p>
                <p className={cn("text-sm font-medium opacity-80", paymentSuccess ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400")}>
                  {paymentSuccess ? (tr('landing_hero_subtitle') || 'Ya puedes disfrutar de todas las ventajas de tu plan.') : (paymentError || 'Inténtalo de nuevo más tarde.')}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => { setPaymentSuccess(false); setPaymentError(null); }}>
                <XCircle className="h-5 w-5 opacity-50 hover:opacity-100" />
              </Button>
            </div>
          </div>
        )}

        {/* Cancel Success Message */}
        {cancelSuccess && (
          <div className="p-5 rounded-[var(--radius-panel)] border-2 shadow-sm animate-in zoom-in-95 fade-in duration-300 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800/50">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-[var(--radius-card)] bg-amber-100 dark:bg-amber-900/30 text-amber-600">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <p className="text-base font-semibold tracking-tight text-amber-900 dark:text-amber-100">
                  {tr('sub_cancel_scheduled') || 'Suscripción cancelada'}
                </p>
                <p className="text-sm font-medium text-amber-700 dark:text-amber-400 opacity-80">
                  {tr('sub_access_until_info') || 'Seguirás teniendo acceso hasta el final de tu período de facturación actual.'}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setCancelSuccess(false)}>
                <XCircle className="h-5 w-5 opacity-50 hover:opacity-100" />
              </Button>
            </div>
          </div>
        )}

      {/* Checkout Modal */}
      {checkoutModal && (
        <CheckoutModal
          isOpen={checkoutModal.isOpen}
          planId={checkoutModal.planId}
          planName={checkoutModal.planName}
          price={checkoutModal.price}
          onClose={() => setCheckoutModal(null)}
          onSuccess={() => {
            setPaymentSuccess(true);
            setCheckoutModal(null);
            loadSubscriptionData();
          }}
        />
      )}

        {/* Current Subscription Status */}
        {currentPlan !== 'free' && subData && (
          <div className="space-y-6">
            <Card className="border-0 shadow-sm overflow-hidden relative group bg-sunk">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVHJhbnNmb3JtPSJyb3RhdGUoNDUpIj48cGF0aCBkPSJNLTEwIDMwaDYwdi0yMGgtNjB6IiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDUpIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCBmaWxsPSJ1cmwoI2EpIiB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIi8+PC9zdmc+')] opacity-20 group-hover:opacity-30 transition-opacity duration-700" />
              <CardContent className="py-10 relative">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-[var(--radius-panel)] bg-white/20 flex items-center justify-center shadow-sm border border-white/30 transform transition-transform duration-500">
                      <Crown className="h-10 w-10 text-white" />
                    </div>
                    <div className="text-center md:text-left">
                      <h2 className="text-4xl font-semibold text-white capitalize tracking-tight mb-1">
                        {getPlanName(subData.subscription?.plan || currentPlan)}
                      </h2>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20">
                        <div className={cn("w-2 h-2 rounded-full", subData.subscription?.status === 'active' ? 'bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,1)]' : 'bg-red-400')} />
                        <span className="text-xs font-semibold text-white">
                          {subData.subscription?.status === 'active' ? (tr('sub_status_active') || 'Activa') : (tr('sub_status_canceled') || 'Cancelada')}
                        </span>
                      </div>
                    </div>
                  </div>
                  {subData.subscription?.currentPeriodEnd && (
                    <div className="bg-white/10 p-6 rounded-[var(--radius-panel)] border border-white/20 shadow-sm min-w-[200px] text-center">
                      <p className="text-xs font-semibold text-white/70 mb-2">{tr('sub_period_end') || 'Vence el'}</p>
                      <p className="text-3xl font-semibold text-white">
                        {new Date(subData.subscription.currentPeriodEnd).toLocaleDateString(lang === 'en' ? 'en-US' : 'es-ES', { day: 'numeric', month: 'short' })}
                      </p>
                      <p className="text-xs text-white/50 font-bold mt-1">{new Date(subData.subscription.currentPeriodEnd).getFullYear()}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-6">
                <Card className="border-line dark:bg-slate-950 shadow-sm overflow-hidden glass-card">
                  <CardHeader className="pb-4 border-b border-slate-50 dark:border-slate-800/50">
                    <CardTitle className="flex items-center gap-3 text-lg font-semibold text-ink tracking-tight">
                      <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <ArrowRight className="h-5 w-5" />
                      </div>
                      {tr('sub_billing_upcoming') || 'Próximo Pago'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-8">
                    <div className="flex flex-col sm:flex-row items-center justify-between p-6 rounded-[var(--radius-panel)] bg-slate-50 dark:bg-slate-900 border border-line shadow-inner gap-6 text-center sm:text-left transition-all hover:border-emerald-500/30 group">
                      <div className="flex flex-col sm:flex-row items-center gap-6">
                        <div className="w-16 h-16 rounded-[var(--radius-card)] p-px shadow-sm group-hover:rotate-6 transition-transform bg-sunk">
                          <div className="w-full h-full rounded-[var(--radius-card)] bg-surface flex items-center justify-center">
                            <CreditCard className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                          </div>
                        </div>
                        <div>
                          <p className="text-xl font-semibold text-ink capitalize">
                            NutriFlow {getPlanName(subData.subscription?.plan || 'free')}
                          </p>
                          <p className="text-sm font-bold text-subtle mt-1">
                            {tr('sub_billing_details') || 'Detalles de facturación'}
                          </p>
                        </div>
                      </div>
                      <div className="text-center sm:text-right">
                        <p className="text-4xl font-semibold text-ink">
                          ${subData.subscription?.amount ? subData.subscription.amount.toFixed(2) : (subData.subscription?.plan === 'pro' ? '19.99' : '9.99')}
                        </p>
                        <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1">USD / {tr('common_back')||'Més'}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {subData.history && subData.history.length > 0 && (
                  <Card className="border-line dark:bg-slate-950 shadow-sm glass-card">
                    <CardHeader className="pb-4 border-b border-slate-50 dark:border-slate-800/50">
                      <CardTitle className="flex items-center gap-3 text-lg font-semibold text-ink tracking-tight">
                        <div className="p-2 rounded-xl bg-orange-500/10 text-orange-600">
                          <Receipt className="h-5 w-5" />
                        </div>
                        {tr('sub_billing_history') || 'Historial de Pagos'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-4">
                      {subData.history.map((h: any, idx: number) => (
                        <div key={idx} className="flex flex-col sm:flex-row items-center justify-between p-5 rounded-[var(--radius-panel)] border border-line hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-all group gap-4">
                          <div className="flex items-center gap-4">
                            <div className={cn(
                              "w-12 h-12 rounded-[var(--radius-card)] flex items-center justify-center transition-colors shadow-sm",
                              h.status === 'active' ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600" : "bg-slate-50 dark:bg-slate-900 text-slate-400"
                            )}>
                              <Calendar className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="text-base font-semibold text-ink capitalize">{getPlanName(h.plan)}</p>
                              <p className="text-xs font-bold text-subtle">
                                {new Date(h.createdAt).toLocaleDateString(lang === 'en' ? 'en-US' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <p className="text-2xl font-semibold text-ink">${h.amount ? h.amount.toFixed(2) : (h.plan === 'pro' ? '19.99' : '9.99')}</p>
                            <div className={cn(
                              "px-3 py-1 rounded-full text-xs font-semibold border",
                              h.status === 'active' ? "bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800" : "bg-slate-50 dark:bg-slate-900 text-slate-400 border-line"
                            )}>
                              {h.status === 'active' ? (tr('sub_status_active') || 'Aceptado') : (tr('sub_status_canceled') || 'Exp.')}
                            </div>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>

              <div className="space-y-6">
                <Card className="border-line dark:bg-slate-950 shadow-sm glass-card overflow-hidden">
                  <div className="bg-slate-50 dark:bg-slate-900 px-6 py-4 border-b border-line">
                    <p className="text-xs font-semibold text-slate-400">{tr('common_confirm') || 'Acciones'}</p>
                  </div>
                  <CardContent className="p-4 space-y-3">
                    {currentPlan !== 'free' && subData?.subscription?.status === 'active' && !subData.subscription?.cancelAtPeriodEnd && (
                      <Button
                        variant="destructive"
                        className="w-full justify-center gap-3 h-14 rounded-[var(--radius-card)] font-bold shadow-sm"
                        onClick={() => {
                          if (confirm(tr('set_acc_delete_confirm') || '¿Estás seguro de que quieres cancelar tu suscripción? Perderás acceso al finalizar el período actual.')) {
                            handleCancelSubscription();
                          }
                        }}
                        disabled={isCanceling}
                      >
                        {isCanceling ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <XCircle className="h-5 w-5" />
                        )}
                        {isCanceling ? 'Cancelando...' : (tr('sub_cancel_plan') || 'Cancelar Suscripción')}
                      </Button>
                    )}
                    {subData?.subscription?.cancelAtPeriodEnd && (
                      <div className="p-4 rounded-[var(--radius-card)] bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 text-center">
                        <p className="text-sm font-bold text-amber-700 dark:text-amber-400">
                          ⚠️ {tr('sub_cancel_scheduled') || 'Tu suscripción se cancelará al final del período actual.'}
                        </p>
                        {subData.subscription?.currentPeriodEnd && (
                          <p className="text-xs text-amber-600 dark:text-amber-500 mt-1">
                            {tr('sub_access_until') || 'Acceso hasta:'} {new Date(subData.subscription.currentPeriodEnd).toLocaleDateString(lang === 'en' ? 'en-US' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </p>
                        )}
                      </div>
                    )}
                    <Button
                      variant="outline"
                      className="w-full justify-center gap-3 h-12 rounded-[var(--radius-card)] border-line hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-700 dark:hover:text-emerald-400 hover:border-emerald-300 dark:hover:border-emerald-800 font-bold transition-all"
                      onClick={() => {
                        const el = document.getElementById('plans-section');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      <ArrowRight className="h-4 w-4" /> {tr('sub_change_plan') || 'Cambiar Plan'}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm relative overflow-hidden group bg-sunk">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl transition-transform duration-1000" />
                  <CardContent className="p-8 text-center space-y-4">
                    <div className="w-14 h-14 rounded-[var(--radius-card)] bg-white/20 flex items-center justify-center mx-auto mb-2 shadow-sm border border-white/30 rotate-3 group-hover:rotate-0 transition-transform">
                      <AlertCircle className="h-8 w-8 text-white" />
                    </div>
                    <p className="text-lg font-semibold text-white leading-tight tracking-tight">{tr('sub_help_title') || '¿Necesitas Ayuda?'}</p>
                    <p className="text-xs text-white/70 font-medium leading-relaxed">
                      {tr('sub_help_desc') || 'Si tienes problemas con tu suscripción, contacta a soporte.'}
                    </p>
                    <Button 
                      onClick={() => setIsSupportOpen(true)}
                      className="w-full rounded-[var(--radius-card)] bg-white text-indigo-700 hover:bg-indigo-50 font-semibold text-xs h-11 border-0 shadow-sm transition-all"
                    >
                      {tr('sub_help_cta') || 'Soporte 24/7'}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Support Modal */}
        <AnimatePresence>
          {isSupportOpen && (
            <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSupportOpen(false)}
                className="absolute inset-0 bg-slate-950/80"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-md bg-surface rounded-[var(--radius-panel)] shadow-sm p-8 border border-line"
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-semibold text-ink tracking-tight">{lang === 'es' ? 'Soporte' : 'Support'}</h3>
                  <button onClick={() => setIsSupportOpen(false)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-5 w-5" /></button>
                </div>
                <form onSubmit={handleSupportSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-400">Asunto</label>
                    <Input 
                      value={supportData.subject}
                      onChange={(e) => setSupportData({...supportData, subject: e.target.value})}
                      placeholder="Problema con mi plan..." 
                      className="rounded-[var(--radius-card)] h-12 bg-sunk border-0" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-400">Mensaje</label>
                    <Textarea 
                      value={supportData.message}
                      onChange={(e) => setSupportData({...supportData, message: e.target.value})}
                      placeholder="Escribe aquí tu problema..." 
                      className="rounded-[var(--radius-card)] min-h-[120px] bg-sunk border-0" 
                      required
                    />
                  </div>
                  <Button 
                    type="submit" 
                    disabled={supportLoading}
                    className="w-full h-14 rounded-[var(--radius-card)] bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm"
                  >
                    {supportLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Enviar Ticket'}
                  </Button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <section id="plans-section" className="pt-4">
          <h2 className="text-xl font-semibold">{lang === 'es' ? 'Planes' : 'Plans'}</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {PLANS.map((plan) => {
              const isCurrentPlan = currentPlan === plan.id;
              return (
                <PlanCard
                  key={plan.id}
                  planId={plan.id as PlanId}
                  highlighted={plan.highlighted}
                  action={isCurrentPlan ? (
                    <Button variant="outline" className="w-full" disabled>{tr('sub_current_plan')}</Button>
                  ) : (
                    <Button className="w-full" variant={plan.highlighted ? 'primary' : 'outline'} loading={isLoading === plan.id} onClick={() => handlePlanSelect(plan.id)}>
                      {plan.cta}
                    </Button>
                  )}
                />
              );
            })}
          </div>
          <p className="mt-4 text-sm text-subtle">{tr('sub_billing_note')}</p>
        </section>

        <section className="rounded-[var(--radius-panel)] border border-line bg-surface p-6 sm:p-8">
          <h2 className="text-xl font-semibold">{tr('sub_faq_title')}</h2>
          <dl className="mt-6 grid gap-6 md:grid-cols-2">
            {[
              { q: tr('sub_faq_q1'), a: tr('sub_faq_a1') },
              { q: tr('sub_faq_q2'), a: tr('sub_faq_a2') },
              { q: tr('sub_faq_q3'), a: tr('sub_faq_a3') },
              { q: tr('sub_faq_q4'), a: tr('sub_faq_a4') },
            ].map((faq, i) => (
              <div key={i}>
                <dt className="font-medium">{faq.q}</dt>
                <dd className="mt-1 text-sm text-subtle">{faq.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="grid md:grid-cols-2 gap-8 pt-12">
           <PromoCodeRedeemer />
           <ReferralProgram />
        </div>
      </div>
  );
}
