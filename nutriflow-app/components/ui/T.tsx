'use client';

import { useLang } from '@/context/LangContext';

/** Inline bilingual text for one-off copy that has no translation key. */
export function T({ es, en }: { es: string; en: string }) {
  const { lang } = useLang();
  return <>{lang === 'es' ? es : en}</>;
}
