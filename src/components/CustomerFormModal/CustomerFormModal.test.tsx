import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import CustomerFormModal from './CustomerFormModal';
import type { Customer } from '../../types';

describe('CustomerFormModal', () => {
  it('submits a new customer with eyesight details', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <CustomerFormModal
        initialCustomer={null}
        isNewVisitMode={false}
        onSave={onSave}
        onClose={onClose}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('e.g. Imran Siddiqui'), {
      target: { value: 'Imran Siddiqui' },
    });
    fireEvent.change(screen.getByPlaceholderText('+91 98765 43210'), {
      target: { value: '+91 99887 76655' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save record/i }));

    expect(onSave).toHaveBeenCalledTimes(1);
    const savedArg = onSave.mock.calls[0][0] as Customer;
    expect(savedArg.name).toBe('Imran Siddiqui');
    expect(savedArg.phone).toBe('+91 99887 76655');
    expect(savedArg.visits).toHaveLength(1);
  });

  it('appends a new visit when isNewVisitMode is true', async () => {
    const existing: Customer = {
      id: 'cust-1',
      name: 'Ayaan Khan',
      age: 29,
      phone: '+91 98765 43210',
      status: 'Delivered',
      visits: [
        {
          id: 'visit-old',
          visitDate: '2025-01-10',
          rightEye: { sph: '-1.00', cyl: '', axis: '', add: '' },
          leftEye: { sph: '-1.00', cyl: '', axis: '', add: '' },
          pd: '63',
          notes: 'Old visit',
        },
      ],
    };

    const onSave = vi.fn().mockResolvedValue(undefined);
    render(
      <CustomerFormModal
        initialCustomer={existing}
        isNewVisitMode={true}
        onSave={onSave}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText(/New Eye Test — Ayaan Khan/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /save record/i }));

    const savedArg = onSave.mock.calls[0][0] as Customer;
    expect(savedArg.visits).toHaveLength(2);
    expect(savedArg.visits[1].id).toBe('visit-old');
  });

  it('warns when entering a duplicate phone number and lets user switch to New Test', () => {
    const existing: Customer = {
      id: 'cust-1',
      name: 'Ayaan Khan',
      age: 29,
      phone: '+91 98765 43210',
      status: 'Delivered',
      visits: [],
    };
    const onSwitchToNewVisit = vi.fn();

    render(
      <CustomerFormModal
        initialCustomer={null}
        isNewVisitMode={false}
        existingCustomers={[existing]}
        onSwitchToNewVisit={onSwitchToNewVisit}
        onSave={vi.fn()}
        onClose={vi.fn()}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('+91 98765 43210'), {
      target: { value: '9876543210' },
    });

    expect(screen.getByRole('alert')).toHaveTextContent(/Ayaan Khan/i);
    fireEvent.click(
      screen.getByRole('button', { name: /add new test for ayaan khan/i })
    );
    expect(onSwitchToNewVisit).toHaveBeenCalledWith(existing);
  });

  it('saves advance paid and clears amount due when Payment Settled is checked', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(
      <CustomerFormModal
        initialCustomer={null}
        isNewVisitMode={false}
        onSave={onSave}
        onClose={vi.fn()}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('e.g. Imran Siddiqui'), {
      target: { value: 'Neha Verma' },
    });
    fireEvent.change(screen.getByPlaceholderText('+91 98765 43210'), {
      target: { value: '+91 98111 00000' },
    });

    const numberInputs = screen.getAllByPlaceholderText('0');
    fireEvent.change(numberInputs[0], { target: { value: '500' } });
    fireEvent.change(numberInputs[1], { target: { value: '1000' } });

    fireEvent.click(screen.getByRole('checkbox', { name: /payment settled/i }));
    fireEvent.click(screen.getByRole('button', { name: /save record/i }));

    const saved = onSave.mock.calls[0][0] as Customer;
    expect(saved.visits[0].advancePaid).toBe(500);
    expect(saved.visits[0].amountDue).toBe(0);
    expect(saved.visits[0].paymentSettled).toBe(true);
  });
});
