import {
  MessageCircle,
  Edit3,
  Trash2,
  History,
  PlusCircle,
} from 'lucide-react';
import { formatEyeLine, isDueForCheckup } from '../../utils/messaging';
import type { Customer } from '../../types';

interface CustomerCardProps {
  customer: Customer;
  onMessage: (customer: Customer) => void;
  onHistory: (customer: Customer) => void;
  onNewVisit: (customer: Customer) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}

export default function CustomerCard({
  customer,
  onMessage,
  onHistory,
  onNewVisit,
  onEdit,
  onDelete,
}: CustomerCardProps) {
  const latest = customer.visits?.[0];
  const due = isDueForCheckup(latest?.visitDate);
  const statusBadgeClass =
    customer.status === 'Ready for Pickup'
      ? 'badge-ready'
      : customer.status === 'Ordered'
        ? 'badge-ordered'
        : '';

  return (
    <article className="customer-card">
      <div className="customer-top">
        <div>
          <div className="customer-name-row">
            <h3 className="customer-name">{customer.name}</h3>
            <span className={`badge ${statusBadgeClass}`}>
              {customer.status || 'Testing Only'}
            </span>
            {due && <span className="badge badge-due">Due for Checkup</span>}
          </div>
          <div className="customer-meta">
            <span>Mobile: {customer.phone}</span>
            {customer.age ? <span>Age: {customer.age}</span> : null}
            <span>Last Test: {latest?.visitDate || 'Not recorded'}</span>
            {customer.visits?.length > 1 && (
              <span>({customer.visits.length} visits)</span>
            )}
          </div>
        </div>
      </div>

      <div className="eye-grid">
        <div className="eye-box">
          <strong>Right Eye (OD)</strong>
          {formatEyeLine('Power', latest?.rightEye).replace('Power: ', '')}
        </div>
        <div className="eye-box">
          <strong>Left Eye (OS)</strong>
          {formatEyeLine('Power', latest?.leftEye).replace('Power: ', '')}
        </div>
      </div>

      {latest?.notes && (
        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
          Notes: {latest.notes}
        </div>
      )}

      <div className="customer-actions">
        <div className="action-group">
          <button
            className="btn btn-sm btn-whatsapp"
            onClick={() => onMessage(customer)}
          >
            <MessageCircle size={15} />
            Send Message (WhatsApp / SMS)
          </button>
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => onHistory(customer)}
          >
            <History size={15} />
            History &amp; Print
          </button>
        </div>

        <div className="action-group">
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => onNewVisit(customer)}
          >
            <PlusCircle size={15} />
            New Test
          </button>
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => onEdit(customer)}
          >
            <Edit3 size={15} />
            Edit
          </button>
          <button
            className="btn btn-sm btn-danger"
            aria-label={`Delete ${customer.name}`}
            onClick={() => onDelete(customer)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
