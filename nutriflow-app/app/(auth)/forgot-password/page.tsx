'use client';
import { AuthShell } from '../AuthShell';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Leaf, Loader2, Mail, ArrowLeft, CheckCircle, Shield, Sparkles, ArrowRight } from 'lucide-react';
import { useLang } from '@/context/LangContext';

export default function ForgotPasswordPage() {
  const { tr, lang } = useLang();
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [success, setSuccess] = React.useState(false);
  const [email, setEmail] = React.useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Error al procesar la solicitud');
      }

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Error al procesar la solicitud');
    } finally {
      setIsLoading(false);
    }
  }

  if (success) {
    return (
      <AuthShell>
        <Card className="w-full border-0 bg-transparent p-0 shadow-none">
            <CardHeader className="space-y-4 px-0">
              <div className="flex justify-center mb-2">
                <div className="p-4 bg-sunk">
                  <CheckCircle className="h-10 w-10 text-white" />
                </div>
              </div>
              <CardTitle className="text-3xl text-ink tracking-tight">
                {lang === 'es' ? '¡Email enviado!' : 'Email sent!'}
              </CardTitle>
              <CardDescription className="text-subtle font-medium">
                {lang === 'es'
                  ? 'Si el email está registrado, recibirás un enlace para restablecer tu contraseña'
                  : 'If the email is registered, you will receive a link to reset your password'}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4 px-0">
              <div className="mx-6 p-5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40">
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-emerald-900 dark:text-emerald-300">
                      {lang === 'es' ? 'Revisa tu bandeja de entrada' : 'Check your inbox'}
                    </p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1 font-medium">
                      {lang === 'es'
                        ? 'El enlace expirará en 1 hora por seguridad. Revisa también la carpeta de spam.'
                        : 'The link will expire in 1 hour for security. Also check your spam folder.'}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>

            <CardFooter className="px-0 pt-4">
              <Link href="/login" className="w-full">
                <Button variant="outline" className="w-full bg-white dark:bg-slate-800 border-line hover:bg-slate-50 dark:hover:bg-slate-700 font-semibold transition-all duration-300">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {tr('auth_login')}
                </Button>
              </Link>
            </CardFooter>
          </Card>
          </AuthShell>
    );
  }

  return (
    <AuthShell>
      <Card className="w-full border-0 bg-transparent p-0 shadow-none">
          <CardHeader className="space-y-4 px-0">
            <div className="flex items-center justify-between mb-2">
              <Link href="/login" className="inline-flex items-center gap-2 group">
                <div className="p-2.5 transition-all bg-sunk">
                  <Leaf className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl dark:from-emerald-400 dark:to-emerald-300">
                  NutriFlow
                </span>
              </Link>
            </div>
            <div className="flex justify-center mb-2">
              <div className="p-4 bg-sunk">
                <Mail className="h-10 w-10 text-white" />
              </div>
            </div>
            <CardTitle className="text-3xl text-ink tracking-tight">
              {lang === 'es' ? '¿Olvidaste tu contraseña?' : 'Forgot your password?'}
            </CardTitle>
            <CardDescription className="text-subtle font-medium">
              {lang === 'es'
                ? 'Ingresa tu email y te enviaremos un enlace para restablecerla'
                : 'Enter your email and we will send you a link to reset it'}
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-5 px-0">
              {error && (
                <div className="p-4 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-red-600 dark:text-red-400 text-xs font-bold">!</span>
                  </div>
                  <p className="font-bold">{error}</p>
                </div>
              )}

              <div className="space-y-2.5">
                <Label htmlFor="email" className="text-xs text-subtle ml-1">
                  {tr('auth_email')}
                </Label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-subtle group-focus-within:text-emerald-500 transition-colors">
                    <Mail className="h-5 w-5" />
                  </div>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    disabled={isLoading}
                    autoComplete="email"
                    className="pl-12 transition-all focus:ring-2 focus:ring-emerald-500/20 bg-sunk border-line font-medium text-ink"
                  />
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col space-y-4 px-0 pt-4">
              <Button
                type="submit"
                className="w-full h-16 text-sm font-bold text-white border-0 transition-all"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                    {lang === 'es' ? 'Enviando...' : 'Sending...'}
                  </>
                ) : (
                  <>
                    {lang === 'es' ? 'Enviar enlace de recuperación' : 'Send recovery link'}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>

              <Link href="/login" className="w-full">
                <Button variant="outline" className="w-full bg-white dark:bg-slate-800 border-line hover:bg-slate-50 dark:hover:bg-slate-700 font-semibold transition-all duration-300">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {tr('auth_login')}
                </Button>
              </Link>
            </CardFooter>
          </form>
        </Card>
        </AuthShell>
  );
}
