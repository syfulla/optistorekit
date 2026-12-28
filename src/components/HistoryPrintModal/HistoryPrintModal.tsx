import { useState } from 'react';
import { X, FileDown, PlusCircle } from 'lucide-react';
import {
  STORE_NAME,
  STORE_PHONE,
  STORE_ADDRESS,
  CURRENCY_SYMBOL,
} from '../../config/store';
import { formatEyeLine } from '../../utils/messaging';
import type { Customer } from '../../types';

interface HistoryPrintModalProps {
  customer: Customer | null;
  onAddVisit: (customer: Customer) => void;
  onClose: () => void;
}

export default function HistoryPrintModal({
  customer,
  onAddVisit,
  onClose,
}: HistoryPrintModalProps) {
  const [savingPdf, setSavingPdf] = useState(false);

  if (!customer) return null;

  const handleSavePdf = async () => {
    setSavingPdf(true);
    try {
      const { downloadPrescriptionPdf } = await import('../../utils/pdf');
      downloadPrescriptionPdf(customer);
    } finally {
      setSavingPdf(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header no-print">
          <h2>Prescription &amp; Visit History</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '0 0 4px', color: 'var(--primary)' }}>
            {STORE_NAME}
          </h3>
          {(STORE_ADDRESS || STORE_PHONE) && (
            <div
              style={{
                fontSize: '0.82rem',
                color: 'var(--text-muted)',
                marginBottom: 6,
              }}
            >
              {[STORE_ADDRESS, STORE_PHONE].filter(Boolean).join(' • ')}
            </div>
          )}
          <div style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            <strong>{customer.name}</strong>
            {customer.age ? ` • Age ${customer.age}` : ''} • {customer.phone}
          </div>
        </div>

        <div style={{ display: 'grid', gap: 12 }}>
          {(customer.visits || []).map((v, idx) => (
            <div
              key={v.id || idx}
              style={{
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: 12,
                background: idx === 0 ? '#f0fdfa' : 'var(--surface-alt)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                  fontSize: '0.85rem',
                  fontWeight: 600,
                }}
              >
                <span>
                  Visit Date: {v.visitDate || 'N/A'}{' '}
                  {idx === 0 ? '(Latest)' : ''}
                </span>
                {v.pd ? <span>PD: {v.pd} mm</span> : null}
              </div>
              <div style={{ fontSize: '0.88rem', display: 'grid', gap: 4 }}>
                <div>{formatEyeLine('Right Eye (OD)', v.rightEye)}</div>
                <div>{formatEyeLine('Left Eye (OS)', v.leftEye)}</div>
                {v.notes ? (
                  <div style={{ color: 'var(--text-muted)', marginTop: 4 }}>
                    Notes: {v.notes}
                  </div>
                ) : null}
                {v.paymentSettled ? (
                  <div style={{ color: '#166534', fontWeight: 600, marginTop: 4 }}>
                    Payment: Settled
                    {v.advancePaid !== undefined && v.advancePaid !== ''
                      ? ` (Advance: ${CURRENCY_SYMBOL}${v.advancePaid})`
                      : ''}
                  </div>
                ) : v.advancePaid !== undefined && v.advancePaid !== '' ||
                  (v.amountDue !== undefined && v.amountDue !== '') ? (
                  <div style={{ color: '#92400e', fontWeight: 600, marginTop: 4 }}>
                    {[
                      v.advancePaid !== undefined && v.advancePaid !== ''
                        ? `Advance Paid: ${CURRENCY_SYMBOL}${v.advancePaid}`
                        : '',
                      v.amountDue !== undefined && v.amountDue !== ''
                        ? `Amount Due: ${CURRENCY_SYMBOL}${v.amountDue}`
                        : '',
                    ]
                      .filter(Boolean)
                      .join(' • ')}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        <div className="modal-footer no-print">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              onClose();
              onAddVisit(customer);
            }}
          >
            <PlusCircle size={16} />
            Add New Eye Test
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={savingPdf}
            onClick={handleSavePdf}
          >
            <FileDown size={16} />
            {savingPdf ? 'Saving PDF...' : 'Save PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}
