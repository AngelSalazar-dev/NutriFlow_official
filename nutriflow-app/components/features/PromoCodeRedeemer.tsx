'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLang } from '@/context/LangContext';

interface PromoCodeRedeemerProps {
  onSuccess?: (data: any) => void;
}

export function PromoCodeRedeemer({ onSuccess }: PromoCodeRedeemerProps) {
  const { tr, lang } = useLang();
  const es = lang === 'es';
  const [code, setCode] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [isValidating, setIsValidating] = React.useState(false);
  const [validationResult, setValidationResult] = React.useState<any>(null);
  const [result, setResult] = React.useState<any>(null);
  const [error, setError] = React.useState('');

  const validateCode = async () => {
    if (!code.trim()) return;
    setIsValidating(true);
    setError('');
    setValidationResult(null);
    try {
      const response = await fetch(`/api/promo/redeem?code=${encodeURIComponent(code.trim())}`);
      const data = await response.json();
      if (response.ok) setValidationResult(data);
      else setError(data.error || (es ? 'Código inválido' : 'Invalid code'));
    } catch {
      setError(es ? 'No se pudo validar el código' : "Couldn't check the code");
    } finally {
      setIsValidating(false);
    }
  };

  const redeemCode = async () => {
    if (!code.trim()) return;
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('/api/promo/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim() }),
      });
      const data = await response.json();
      if (response.ok) {
        setResult(data);
        onSuccess?.(data);
      } else {
        setError(data.error || (es ? 'No se pudo canjear el código' : "Couldn't redeem the code"));
      }
    } catch {
      setError(es ? 'No se pudo canjear el código' : "Couldn't redeem the code");
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setCode('');
    setValidationResult(null);
    setResult(null);
    setError('');
  };

  const planName = (p: string) => (p === 'pro' ? tr('sub_plan_pro_name') : tr('sub_plan_premium_name'));

  return (
    <section className="rounded-[var(--radius-panel)] border border-line bg-surface p-6">
      <h2 className="font-semibold">{es ? 'Código promocional' : 'Promo code'}</h2>
      <p className="mt-1 text-sm text-subtle">{es ? 'Canjea un código para activar un plan de pago.' : 'Redeem a code to unlock a paid plan.'}</p>

      {result ? (
        <div className="mt-5 space-y-3" role="status">
          <p className="text-sm">
            <span className="font-medium text-brand">{es ? 'Código canjeado.' : 'Code redeemed.'}</span>{' '}
            {planName(result.plan)}
            {result.expiresAt && <> · {es ? 'hasta' : 'until'} {new Date(result.expiresAt).toLocaleDateString(es ? 'es-ES' : 'en-US')}</>}
          </p>
          <Button variant="outline" size="sm" onClick={reset}>{es ? 'Canjear otro' : 'Redeem another'}</Button>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          <div className="space-y-2">
            <Label htmlFor="promo-code">{es ? 'Código' : 'Code'}</Label>
            <div className="flex gap-2">
              <Input
                id="promo-code"
                value={code}
                onChange={(e) => { setCode(e.target.value.toUpperCase()); setValidationResult(null); setError(''); }}
                placeholder={es ? 'Ej. BETA100' : 'e.g. BETA100'}
                className="font-mono uppercase"
                disabled={isLoading}
              />
              <Button variant="outline" onClick={validateCode} disabled={!code.trim()} loading={isValidating}>
                {es ? 'Validar' : 'Check'}
              </Button>
            </div>
          </div>

          {error && <p className="text-sm text-danger" role="alert">{error}</p>}

          {validationResult && (
            <div className="rounded-[var(--radius-card)] bg-sunk p-4 text-sm">
              <p className="font-medium">{es ? 'Código válido' : 'Valid code'}</p>
              <p className="mt-1 text-subtle">{planName(validationResult.plan)} · {validationResult.duration}</p>
              <Button className="mt-3 w-full" onClick={redeemCode} loading={isLoading}>
                {es ? 'Canjear' : 'Redeem'}
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
