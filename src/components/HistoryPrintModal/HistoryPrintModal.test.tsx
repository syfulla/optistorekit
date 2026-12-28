import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import HistoryPrintModal from './HistoryPrintModal';
import type { Customer } from '../../types';

const customer: Customer = {
  id: 'cust-1',
  name: 'Fatima Begum',
  age: 48,
  phone: '+91 98111 22334',
  status: 'Delivered',
  visits: [
    {
      id: 'v-2',
      visitDate: '2026-12-01',
      rightEye: { sph: '+1.50', cyl: '', axis: '', add: '+2.00' },
      leftEye: { sph: '+1.25', cyl: '', axis: '', add: '+2.00' },
      pd: '61',
      notes: 'Progressive lens',
    },
  ],
};

describe('HistoryPrintModal', () => {
  it('displays visit history and triggers Add New Eye Test', () => {
    const onAddVisit = vi.fn();
    const onClose = vi.fn();

    render(
      <HistoryPrintModal
        customer={customer}
        onAddVisit={onAddVisit}
        onClose={onClose}
      />
    );

    expect(screen.getByText('Fatima Begum')).toBeInTheDocument();
    expect(screen.getByText(/Visit Date: 2026-12-01/i)).toBeInTheDocument();
    expect(screen.getByText(/SPH \+1\.50/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /save pdf/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /add new eye test/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onAddVisit).toHaveBeenCalledWith(customer);
  });
});
