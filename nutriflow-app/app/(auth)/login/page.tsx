'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { AuthShell, AuthAlert } from '../AuthShell';
import { Suspense } from 'react';
import { useLang } from '@/context/LangContext';

function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const { tr, lang } = useLang();
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [dbError, setDbError] = React.useState(false);
  const [redirectTo, setRedirectTo] = React.useState<string | undefined>(undefined);
  const [showPassword, setShowPassword] = React.useState(false);
  const [rememberMe, setRememberMe] = React.useState(false);
  const [lockoutInfo, setLockoutInfo] = React.useState<{ lockedUntil?: number; remainingAttempts?: number } | null>(null);

  // Get redirect URL from query params on client side
  React.useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const redirect = searchParams.get('redirect') || undefined;
    setRedirectTo(redirect);
  }, []);

  // Verificar conexión a la base de datos al cargar
  React.useEffect(() => {
    const checkDbConnection = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.status === 500) {
          setDbError(true);
        }
      } catch (err) {
        console.log('Error checking DB connection');
      }
    };
    checkDbConnection();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setLockoutInfo(null);
    setIsLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const email = formData.get('email') as string;
      const password = formData.get('password') as string;

      // Pass redirect URL to login function
      await login(email, password, redirectTo);
      // Navigation is handled by login() function
    } catch (err: any) {
      console.error('Login error:', err);
      setIsLoading(false);
      
      // Check if it's a lockout error
      if (err.message?.includes('Demasiados intentos')) {
        try {
          const errorData = JSON.parse(err.message.split('{')[1]?.split('}')[0]);
          setLockoutInfo({
            lockedUntil: errorData.lockedUntil,
            remainingAttempts: errorData.remainingAttempts,
          });
        } catch {
          setError(err.message || 'Demasiados intentos. Inténtalo más tarde.');
        }
      } else if (err.message?.includes('fetch') || err.message?.includes('network')) {
        setError(lang === 'es' ? 'Error de conexión. Verifica que el servidor esté funcionando.' : 'Connection error. Check that the server is running.');
      } else if (err.message?.includes('500')) {
        setError(tr('auth_db_error'));
        setDbError(true);
      } else {
        setError(err.message || tr('auth_db_error'));
      }
    }
  }

  return (
    <AuthShell
      title={lang === 'es' ? 'Iniciar sesión' : 'Sign in'}
      subtitle={lang === 'es' ? 'Retoma tu registro donde lo dejaste.' : 'Pick up your log where you left off.'}
    >
      {dbError && (
        <AuthAlert tone="warn">
          <p className="font-medium">{tr('auth_db_error')}</p>
          <p className="mt-1 text-xs opacity-80">{tr('auth_db_error_desc')}</p>
        </AuthAlert>
      )}
      {error && (
        <AuthAlert>
          <p className="font-medium">{error}</p>
          {lockoutInfo?.lockedUntil && (
            <p className="mt-1 text-xs opacity-80">
              {tr('auth_unlocked_at')} {new Date(lockoutInfo.lockedUntil).toLocaleTimeString()}
            </p>
          )}
        </AuthAlert>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">{tr('auth_email')}</Label>
          <Input id="email" name="email" type="email" placeholder="you@example.com" required disabled={isLoading} autoComplete="email" />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">{tr('auth_password')}</Label>
            <Link href="/forgot-password" className="text-sm font-medium text-brand hover:underline">
              {lang === 'es' ? '¿La olvidaste?' : 'Forgot it?'}
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              disabled={isLoading}
              autoComplete="current-password"
              className="pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-1 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-md text-subtle hover:text-ink"
              disabled={isLoading}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-ink-2">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-line accent-[var(--color-brand)]"
            disabled={isLoading}
          />
          {tr('auth_remember')}
        </label>

        <Button type="submit" size="lg" className="w-full" loading={isLoading}>
          {isLoading ? tr('auth_loading') : (lang === 'es' ? 'Iniciar sesión' : 'Sign in')}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-subtle">
        {lang === 'es' ? '¿Aún no tienes cuenta?' : 'No account yet?'}{' '}
        <Link href="/register" className="font-medium text-brand hover:underline">
          {tr('auth_create_account')}
        </Link>
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center bg-canvas"><Loader2 className="h-6 w-6 animate-spin text-subtle" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
