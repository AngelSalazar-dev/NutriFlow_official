'use client';

import * as React from 'react';
import { Sun, Moon, Check, ChevronDown } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useLang } from '@/context/LangContext';
import { cn } from '@/lib/cn';

// The product ships in English with Spanish as the alternative.
const OFFERED = ['en', 'es'];

export function ThemeLangToggle({ collapsed = false, tone = 'default' }: { collapsed?: boolean; tone?: 'default' | 'onDark' }) {
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, languages } = useLang();
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  React.useEffect(() => {
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, []);

  const shown = languages.filter(l => OFFERED.includes(l.code));
  const btn = tone === 'onDark'
    ? 'border-white/35 bg-white/10 text-white hover:bg-white/20'
    : 'border-line bg-surface text-ink-2 hover:bg-sunk hover:text-ink';

  if (!mounted) return <div className="h-9 w-[96px]" aria-hidden />;

  return (
    <div className={cn('flex items-center gap-1.5', collapsed && 'flex-col')}>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        className={cn('grid h-9 w-9 place-items-center rounded-full border transition-colors duration-150', btn)}
      >
        {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      </button>

      <div className="relative" ref={ref}>
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label="Language"
          className={cn('flex h-9 items-center gap-1 rounded-full border px-3 text-xs font-semibold uppercase tracking-wide transition-colors duration-150', btn)}
        >
          {lang}
          {!collapsed && <ChevronDown className={cn('h-3 w-3 opacity-70 transition-transform duration-150', open && 'rotate-180')} />}
        </button>

        {open && (
          <ul role="listbox" aria-label="Language" className="absolute right-0 top-full z-[200] mt-2 w-40 overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface p-1 text-ink shadow-[var(--shadow-lg)]">
            {shown.map(l => {
              const selected = lang === l.code;
              return (
                <li key={l.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => { setLang(l.code); setOpen(false); }}
                    className={cn('flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors', selected ? 'font-medium text-brand' : 'text-ink-2 hover:bg-sunk')}
                  >
                    {l.label}
                    {selected && <Check className="h-3.5 w-3.5" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
