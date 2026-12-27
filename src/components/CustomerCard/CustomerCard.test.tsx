import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import CustomerCard from './CustomerCard';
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
      notes: 'Blue-cut lens',
      advancePaid: 500,
      amountDue: 1000,
      paymentSettled: false,
    },
  ],
};

describe('CustomerCard', () => {
  it('renders customer prescription and triggers action callbacks', () => {
    const onMessage = vi.fn();
    const onHistory = vi.fn();
    const onNewVisit = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <CustomerCard
        customer={customer}
        onMessage={onMessage}
        onHistory={onHistory}
        onNewVisit={onNewVisit}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );

    expect(screen.getByText('Ayaan Khan')).toBeInTheDocument();
    expect(screen.getByText('Ready for Pickup')).toBeInTheDocument();
    expect(screen.getByText(/Advance: ₹500 • Due: ₹1000/)).toBeInTheDocument();
    expect(screen.getByText(/SPH -1\.50/)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /send message \(whatsapp \/ sms\)/i })
    );
    expect(onMessage).toHaveBeenCalledWith(customer);

    fireEvent.click(screen.getByRole('button', { name: /new test/i }));
    expect(onNewVisit).toHaveBeenCalledWith(customer);

    const callLink = screen.getByRole('link', { name: /call ayaan khan/i });
    expect(callLink).toHaveAttribute('href', 'tel:+919876543210');
  });

  it('triggers Mark Ready and Settle Payment quick actions', () => {
    const orderedCustomer: Customer = {
      ...customer,
      status: 'Ordered',
    };
    const onMarkReady = vi.fn();
    const onSettlePayment = vi.fn();

    render(
      <CustomerCard
        customer={orderedCustomer}
        onMessage={vi.fn()}
        onHistory={vi.fn()}
        onNewVisit={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onMarkReady={onMarkReady}
        onSettlePayment={onSettlePayment}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /mark ready/i }));
    expect(onMarkReady).toHaveBeenCalledWith(orderedCustomer);

    fireEvent.click(screen.getByRole('button', { name: /settle payment/i }));
    expect(onSettlePayment).toHaveBeenCalledWith(orderedCustomer);
  });
});
