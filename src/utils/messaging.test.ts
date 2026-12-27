import { describe, it, expect } from 'vitest';
import {
  formatEyeLine,
  generateMessage,
  normalizeWhatsAppDigits,
  buildWhatsAppUrl,
  buildSmsUrl,
  isDueForCheckup,
  hasPaymentDue,
  isPaymentSettled,
} from './messaging';
import type { Customer } from '../types';

const sampleCustomer: Customer = {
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
    },
  ],
};

describe('messaging utilities', () => {
  it('formats eye prescription lines and falls back to Normal / 0.00', () => {
    expect(
      formatEyeLine('Right Eye (OD)', {
        sph: '-1.50',
        cyl: '-0.50',
        axis: '90',
        add: '',
      })
    ).toBe('Right Eye (OD): SPH -1.50 | CYL -0.50 | AXIS 90°');

    expect(formatEyeLine('Left Eye (OS)', {})).toBe(
      'Left Eye (OS): Normal / 0.00'
    );
  });

  it('generates prescription, ready, and reminder messages', () => {
    const rxMsg = generateMessage(
      'prescription',
      sampleCustomer,
      sampleCustomer.visits[0]
    );
    expect(rxMsg).toContain('Ayaan Khan');
    expect(rxMsg).toContain('SPH -1.50');
    expect(rxMsg).toContain('PD: 63 mm');

    const readyMsg = generateMessage('ready', sampleCustomer, {
      ...sampleCustomer.visits[0],
      amountDue: 850,
      paymentSettled: false,
    });
    expect(readyMsg).toContain('glasses are ready for pickup');
    expect(readyMsg).toContain('Balance due: ₹850.');

    const settledReadyMsg = generateMessage('ready', sampleCustomer, {
      ...sampleCustomer.visits[0],
      amountDue: 850,
      paymentSettled: true,
    });
    expect(settledReadyMsg).not.toContain('Balance due');

    const reminderMsg = generateMessage(
      'reminder',
      sampleCustomer,
      sampleCustomer.visits[0]
    );
    expect(reminderMsg).toContain('2026-12-20');
  });

  it('normalizes 10-digit local numbers with default country code', () => {
    expect(normalizeWhatsAppDigits('9876543210', '91')).toBe('919876543210');
    expect(normalizeWhatsAppDigits('+91 98765-43210', '91')).toBe(
      '919876543210'
    );
  });

  it('builds valid wa.me and sms URLs', () => {
    const wa = buildWhatsAppUrl('9876543210', 'Hello!', '91');
    expect(wa).toBe('https://wa.me/919876543210?text=Hello!');

    const sms = buildSmsUrl('+91 98765 43210', 'Hello!');
    expect(sms).toBe('sms:+919876543210?body=Hello!');
  });

  it('detects customers due for a 6-month checkup', () => {
    expect(isDueForCheckup('2025-01-01', 6)).toBe(true);
    const today = new Date().toISOString().slice(0, 10);
    expect(isDueForCheckup(today, 6)).toBe(false);
    expect(isDueForCheckup('', 6)).toBe(false);
  });

  it('identifies payment due vs payment settled visits', () => {
    expect(hasPaymentDue({ amountDue: 1200, paymentSettled: false })).toBe(
      true
    );
    expect(hasPaymentDue({ amountDue: 1200, paymentSettled: true })).toBe(
      false
    );
    expect(hasPaymentDue({ amountDue: 0, paymentSettled: false })).toBe(false);

    expect(isPaymentSettled({ paymentSettled: true })).toBe(true);
    expect(isPaymentSettled({ paymentSettled: false })).toBe(false);
  });
});
