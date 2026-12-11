import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PromoCodeRedeemer } from '@/components/features/PromoCodeRedeemer';
import { ToastProvider } from '@/components/ui/toast';
import { AuthProvider } from '@/context/AuthContext';

// Mock fetch
global.fetch = jest.fn();

function renderWithProviders(component: React.ReactElement) {
  return render(
    <ToastProvider>
      <AuthProvider>
        {component}
      </AuthProvider>
    </ToastProvider>
  );
}

describe('PromoCodeRedeemer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly', () => {
    renderWithProviders(<PromoCodeRedeemer />);
    
    expect(screen.getByText('Promo code')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e.g. BETA100/i)).toBeInTheDocument();
    expect(screen.getByText('Check')).toBeInTheDocument();
  });

  it('shows validation error for empty code', async () => {
    renderWithProviders(<PromoCodeRedeemer />);
    
    const validateButton = screen.getByText('Check');
    expect(validateButton).toBeDisabled();
  });

  it('validates a valid code', async () => {
    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        valid: true,
        plan: 'premium',
        duration: '1 months',
        usesRemaining: 'Ilimitados',
      }),
    });

    renderWithProviders(<PromoCodeRedeemer />);
    
    const input = screen.getByPlaceholderText(/e.g. BETA100/i);
    fireEvent.change(input, { target: { value: 'BETA100' } });
    
    const validateButton = screen.getByText('Check');
    fireEvent.click(validateButton);
    
    await waitFor(() => {
      expect(screen.getByText('Valid code')).toBeInTheDocument();
    });
  });

  it('shows error for invalid code', async () => {
    (fetch as jest.Mock).mockResolvedValue({
      ok: false,
      json: async () => ({
        error: 'Invalid or expired code',
      }),
    });

    renderWithProviders(<PromoCodeRedeemer />);
    
    const input = screen.getByPlaceholderText(/e.g. BETA100/i);
    fireEvent.change(input, { target: { value: 'INVALID' } });
    
    const validateButton = screen.getByText('Check');
    fireEvent.click(validateButton);
    
    await waitFor(() => {
      expect(screen.getByText('Invalid or expired code')).toBeInTheDocument();
    });
  });
});
