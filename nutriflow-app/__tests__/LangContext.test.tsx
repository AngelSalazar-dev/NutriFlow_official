import { render, screen } from '@testing-library/react';
import { LangProvider, useLang } from '@/context/LangContext';

function Probe() {
  return <span data-testid="lang">{useLang().lang}</span>;
}

describe('LangProvider default language', () => {
  beforeEach(() => localStorage.clear());

  it('defaults to English even when the browser is Spanish', () => {
    Object.defineProperty(navigator, 'language', { value: 'es-MX', configurable: true });
    render(<LangProvider><Probe /></LangProvider>);
    expect(screen.getByTestId('lang')).toHaveTextContent('en');
  });

  it('keeps a stored Spanish choice', () => {
    localStorage.setItem('nf-lang', 'es');
    render(<LangProvider><Probe /></LangProvider>);
    expect(screen.getByTestId('lang')).toHaveTextContent('es');
  });
});
