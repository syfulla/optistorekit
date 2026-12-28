import { jsPDF } from 'jspdf';
import {
  STORE_NAME,
  STORE_PHONE,
  STORE_ADDRESS,
  CURRENCY_SYMBOL,
} from '../config/store';
import { formatEyeLine } from './messaging';
import type { Customer } from '../types';

function pdfCurrency(amount: number | string): string {
  const symbol = CURRENCY_SYMBOL === '₹' ? 'Rs. ' : CURRENCY_SYMBOL;
  return `${symbol}${amount}`;
}

export function buildPrescriptionFilename(customerName: string): string {
  const slug =
    customerName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'customer';
  return `${slug}-prescription.pdf`;
}

export function downloadPrescriptionPdf(customer: Customer): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const marginX = 16;
  const maxWidth = 178;
  let y = 20;

  // Store Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 118, 110);
  doc.text(STORE_NAME, marginX, y);
  y += 7;

  const storeContact = [STORE_ADDRESS, STORE_PHONE].filter(Boolean).join(' | ');
  if (storeContact) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(storeContact, marginX, y);
    y += 6;
  }

  doc.setDrawColor(226, 232, 240);
  doc.line(marginX, y, marginX + maxWidth, y);
  y += 9;

  // Customer Info
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(`Customer: ${customer.name}`, marginX, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  const metaParts = [
    `Mobile: ${customer.phone}`,
    customer.age ? `Age: ${customer.age}` : '',
    `Status: ${customer.status || 'Testing Only'}`,
  ].filter(Boolean);
  doc.text(metaParts.join('   |   '), marginX, y);
  y += 10;

  // Visits
  const visits = customer.visits || [];
  visits.forEach((v, idx) => {
    if (y > 255) {
      doc.addPage();
      y = 20;
    }

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(marginX, y, maxWidth, 34, 2, 2, 'FD');

    let innerY = y + 7;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 118, 110);
    const title = `Visit Date: ${v.visitDate || 'N/A'}${idx === 0 ? ' (Latest)' : ''}${v.pd ? `   |   PD: ${v.pd} mm` : ''}`;
    doc.text(title, marginX + 4, innerY);
    innerY += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(formatEyeLine('Right Eye (OD)', v.rightEye), marginX + 4, innerY);
    innerY += 5.5;
    doc.text(formatEyeLine('Left Eye (OS)', v.leftEye), marginX + 4, innerY);
    innerY += 5.5;

    const extras: string[] = [];
    if (v.notes) extras.push(`Notes: ${v.notes}`);
    if (v.paymentSettled) {
      extras.push(
        v.advancePaid !== undefined && v.advancePaid !== ''
          ? `Payment: Settled (Advance: ${pdfCurrency(v.advancePaid)})`
          : 'Payment: Settled'
      );
    } else if (
      (v.advancePaid !== undefined && v.advancePaid !== '') ||
      (v.amountDue !== undefined && v.amountDue !== '')
    ) {
      const p: string[] = [];
      if (v.advancePaid !== undefined && v.advancePaid !== '') {
        p.push(`Advance: ${pdfCurrency(v.advancePaid)}`);
      }
      if (v.amountDue !== undefined && v.amountDue !== '') {
        p.push(`Due: ${pdfCurrency(v.amountDue)}`);
      }
      extras.push(p.join(' | '));
    }

    if (extras.length) {
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      doc.text(extras.join('   |   '), marginX + 4, innerY);
    }

    y += 40;
  });

  doc.save(buildPrescriptionFilename(customer.name));
}
