import { describe, it, expect, beforeEach } from 'vitest';
import {
  fetchCustomers,
  saveCustomerRecord,
  deleteCustomerRecord,
} from './storage';
import type { Customer } from '../types';

describe('local storage data layer', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('seeds sample customers when localStorage is empty', async () => {
    const customers = await fetchCustomers(false);
    expect(customers.length).toBeGreaterThanOrEqual(3);
  });

  it('saves, updates, and deletes a customer record locally', async () => {
    const newCustomer: Customer = {
      id: 'cust-test-1',
      name: 'Zaid Patel',
      age: 35,
      phone: '+91 90000 11111',
      status: 'Ordered',
      visits: [
        {
          id: 'v-test-1',
          visitDate: '2026-12-27',
          rightEye: { sph: '-2.00', cyl: '', axis: '', add: '' },
          leftEye: { sph: '-2.00', cyl: '', axis: '', add: '' },
          pd: '62',
          notes: 'Test note',
        },
      ],
    };

    await saveCustomerRecord(newCustomer, false);
    let all = await fetchCustomers(false);
    expect(all.some((c) => c.id === 'cust-test-1')).toBe(true);

    await saveCustomerRecord(
      { ...newCustomer, status: 'Ready for Pickup' },
      false
    );
    all = await fetchCustomers(false);
    const updated = all.find((c) => c.id === 'cust-test-1');
    expect(updated?.status).toBe('Ready for Pickup');

    await deleteCustomerRecord('cust-test-1', false);
    all = await fetchCustomers(false);
    expect(all.some((c) => c.id === 'cust-test-1')).toBe(false);
  });
});
