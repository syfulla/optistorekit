import {
  STORE_NAME,
  STORE_SLUG,
  STORE_PHONE,
  STORE_ADDRESS,
  CURRENCY_SYMBOL,
  DEFAULT_COUNTRY_CODE,
} from '../config/store';
import type {
  Customer,
  EyePrescription,
  MessageTemplateId,
  OrderStatus,
  Visit,
} from '../types';

export { STORE_NAME };

export const ORDER_STATUSES: readonly OrderStatus[] = [
  'Testing Only',
  'Ordered',
  'Ready for Pickup',
  'Delivered',
];

export const MESSAGE_TEMPLATES: readonly {
  id: MessageTemplateId;
  label: string;
}[] = [
  { id: 'prescription', label: 'Eye Test Summary' },
  { id: 'ready', label: 'Glasses Ready for Pickup' },
  { id: 'reminder', label: '6-Month Checkup Reminder' },
  { id: 'custom', label: 'Custom Message' },
];

export function formatEyeLine(
  label: string,
  eye?: Partial<EyePrescription>
): string {
  const parts: string[] = [];
  if (eye?.sph) parts.push(`SPH ${eye.sph}`);
  if (eye?.cyl) parts.push(`CYL ${eye.cyl}`);
  if (eye?.axis) parts.push(`AXIS ${eye.axis}°`);
  if (eye?.add) parts.push(`ADD ${eye.add}`);
  return `${label}: ${parts.length ? parts.join(' | ') : 'Normal / 0.00'}`;
}

export function generateMessage(
  templateId: MessageTemplateId,
  customer: Customer,
  latestVisit?: Partial<Visit>
): string {
  const name = customer.name || 'Customer';
  const visit = latestVisit || {};
  const odLine = formatEyeLine('Right Eye (OD)', visit.rightEye);
  const osLine = formatEyeLine('Left Eye (OS)', visit.leftEye);
  const pdLine = visit.pd ? `\nPD: ${visit.pd} mm` : '';
  const notesLine = visit.notes ? `\nNote: ${visit.notes}` : '';
  const storeContact = [STORE_ADDRESS, STORE_PHONE].filter(Boolean).join(' | ');
  const contactFooter = storeContact ? `\n\n${STORE_NAME} — ${storeContact}` : '';

  switch (templateId) {
    case 'prescription':
      return (
        `Hello ${name},\n` +
        `Thank you for visiting *${STORE_NAME}*! Here is your eye checkup summary (${visit.visitDate || 'Today'}):\n\n` +
        `${odLine}\n` +
        `${osLine}${pdLine}${notesLine}\n\n` +
        `Please save this message for your records. Visit us anytime if you need assistance!${contactFooter}`
      );
    case 'ready': {
      const dueLine =
        !visit.paymentSettled && Number(visit.amountDue) > 0
          ? `\nBalance due: ${CURRENCY_SYMBOL}${visit.amountDue}.`
          : '';
      return (
        `Hello ${name},\n` +
        `Good news from *${STORE_NAME}*! Your new glasses are ready for pickup.${dueLine}\n\n` +
        `Feel free to visit our store at your convenience to collect them and check the fitting.${contactFooter}`
      );
    }
    case 'reminder':
      return (
        `Hello ${name},\n` +
        `This is a friendly reminder from *${STORE_NAME}*. It has been a while since your last eye checkup (${visit.visitDate || 'previous visit'}).\n\n` +
        `Regular eye tests help keep your vision sharp and comfortable. Drop by anytime for a quick checkup!${contactFooter}`
      );
    case 'custom':
    default:
      return `Hello ${name},\nMessage from *${STORE_NAME}*: `;
  }
}

/**
 * Strips non-digits for wa.me links. If a 10-digit local number is given
 * without a country code, prepends defaultCountryCode.
 */
export function normalizeWhatsAppDigits(
  phone: string,
  defaultCountryCode: string = DEFAULT_COUNTRY_CODE
): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10 && defaultCountryCode) {
    return `${defaultCountryCode}${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(
  phone: string,
  message: string,
  defaultCountryCode: string = DEFAULT_COUNTRY_CODE
): string {
  const digits = normalizeWhatsAppDigits(phone, defaultCountryCode);
  if (!digits) return '#';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildSmsUrl(phone: string, message: string): string {
  const cleaned = String(phone || '').replace(/[^\d+]/g, '');
  if (!cleaned) return '#';
  return `sms:${cleaned}?body=${encodeURIComponent(message)}`;
}

export function isDueForCheckup(
  visitDateStr?: string,
  monthsThreshold: number = 6
): boolean {
  if (!visitDateStr) return false;
  const visitDate = new Date(visitDateStr);
  if (Number.isNaN(visitDate.getTime())) return false;
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - monthsThreshold);
  return visitDate <= cutoff;
}

export function hasPaymentDue(visit?: Partial<Visit>): boolean {
  if (!visit) return false;
  return !visit.paymentSettled && Number(visit.amountDue) > 0;
}

export function isPaymentSettled(visit?: Partial<Visit>): boolean {
  return Boolean(visit?.paymentSettled);
}

export function exportCustomersToCsv(customers: Customer[]): void {
  const headers = [
    'Name',
    'Age',
    'Mobile',
    'Status',
    'Last Visit Date',
    'OD SPH',
    'OD CYL',
    'OD AXIS',
    'OD ADD',
    'OS SPH',
    'OS CYL',
    'OS AXIS',
    'OS ADD',
    'PD',
    'Notes',
    'Advance Paid',
    'Amount Due',
    'Payment Settled',
  ];

  const escapeCsv = (val: unknown): string => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = customers.map((c) => {
    const v = c.visits?.[0];
    const od = v?.rightEye;
    const os = v?.leftEye;
    return [
      c.name,
      c.age,
      c.phone,
      c.status,
      v?.visitDate || '',
      od?.sph || '',
      od?.cyl || '',
      od?.axis || '',
      od?.add || '',
      os?.sph || '',
      os?.cyl || '',
      os?.axis || '',
      os?.add || '',
      v?.pd || '',
      v?.notes || '',
      v?.advancePaid ?? '',
      v?.amountDue ?? '',
      v?.paymentSettled ? 'Yes' : 'No',
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${STORE_SLUG}-customers-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
