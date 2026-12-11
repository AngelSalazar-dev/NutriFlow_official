import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

describe('UI primitives', () => {
  it('primary button uses the brand token', () => {
    render(<Button variant="primary">Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' }).className).toMatch(/\bbg-brand\b/);
  });

  it('pill buttons are fully rounded', () => {
    render(<Button pill>Get started</Button>);
    expect(screen.getByRole('button').className).toMatch(/rounded-full/);
  });

  it('disabled button does not fire clicks', () => {
    const onClick = jest.fn();
    render(<Button disabled onClick={onClick}>Pay</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('loading button is disabled and busy', () => {
    render(<Button loading>Send</Button>);
    const b = screen.getByRole('button');
    expect(b).toBeDisabled();
    expect(b).toHaveAttribute('aria-busy', 'true');
  });

  it('progress exposes its value and tone', () => {
    render(<Progress value={60} tone="data" aria-label="Protein" />);
    const bar = screen.getByRole('progressbar', { name: 'Protein' });
    expect(bar).toHaveAttribute('aria-valuenow', '60');
    expect(bar.innerHTML).toMatch(/bg-data\b/);
  });

  it('brand badge uses the soft brand tone', () => {
    render(<Badge variant="brand">Most popular</Badge>);
    expect(screen.getByText('Most popular').className).toMatch(/bg-brand-soft/);
  });
});
