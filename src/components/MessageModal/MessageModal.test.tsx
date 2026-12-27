import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import MessageModal from './MessageModal';
import type { Customer } from '../../types';

const customer: Customer = {
  id: 'cust-1',
  name: 'Ayaan Khan',
  age: 29,
  phone: '+91 98765 43210',
  status: 'Ready for Pickup',
  visits: [
    {
      id: 'v-1',
      visitDate: '2026-12-20',
      rightEye: { sph: '-1.50', cyl: '-0.50', axis: '90', add: '' },
      leftEye: { sph: '-1.75', cyl: '', axis: '', add: '' },
      pd: '63',
      notes: '',
    },
  ],
};

describe('MessageModal', () => {
  it('renders WhatsApp and SMS links and updates when template changes', () => {
    const { container } = render(
      <MessageModal customer={customer} onClose={vi.fn()} />
    );

    expect(screen.getByText(/Send Message to Ayaan Khan/i)).toBeInTheDocument();

    const waLink = screen.getByRole('link', { name: /send on whatsapp/i });
    expect(waLink).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/919876543210?text=')
    );

    const smsLink = screen.getByRole('link', { name: /send normal message/i });
    expect(smsLink).toHaveAttribute(
      'href',
      expect.stringContaining('sms:+919876543210?body=')
    );

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'prescription' } });

    const textarea = container.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea.value).toContain('SPH -1.50');
  });
});
