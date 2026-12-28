import { describe, it, expect, vi } from 'vitest';
import { buildPrescriptionFilename } from './pdf';

vi.mock('jspdf', () => ({
  jsPDF: vi.fn().mockImplementation(() => ({
    setFont: vi.fn(),
    setFontSize: vi.fn(),
    setTextColor: vi.fn(),
    setDrawColor: vi.fn(),
    setFillColor: vi.fn(),
    text: vi.fn(),
    line: vi.fn(),
    roundedRect: vi.fn(),
    addPage: vi.fn(),
    save: vi.fn(),
  })),
}));

describe('pdf utilities', () => {
  it('builds a clean slugified PDF filename', () => {
    expect(buildPrescriptionFilename('Ayaan Khan')).toBe(
      'ayaan-khan-prescription.pdf'
    );
    expect(buildPrescriptionFilename('  ')).toBe('customer-prescription.pdf');
  });

  it('generates and saves a prescription PDF without throwing', async () => {
    const { downloadPrescriptionPdf } = await import('./pdf');
    expect(() =>
      downloadPrescriptionPdf({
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
            advancePaid: 800,
            amountDue: 1200,
            paymentSettled: false,
          },
        ],
      })
    ).not.toThrow();
  });
});
