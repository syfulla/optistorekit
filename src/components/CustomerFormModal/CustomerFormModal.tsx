import React, { useState, useMemo } from 'react';
import { X, Save, AlertTriangle } from 'lucide-react';
import {
  ORDER_STATUSES,
  normalizeWhatsAppDigits,
} from '../../utils/messaging';
import type { Customer, EyePrescription, OrderStatus, Visit } from '../../types';

interface CustomerFormModalProps {
  initialCustomer: Customer | null;
  isNewVisitMode: boolean;
  existingCustomers?: Customer[];
  onSwitchToNewVisit?: (customer: Customer) => void;
  onSave: (customer: Customer) => Promise<void>;
  onClose: () => void;
}

const emptyEye = (): EyePrescription => ({
  sph: '',
  cyl: '',
  axis: '',
  add: '',
});

export default function CustomerFormModal({
  initialCustomer,
  isNewVisitMode,
  existingCustomers = [],
  onSwitchToNewVisit,
  onSave,
  onClose,
}: CustomerFormModalProps) {
  const existingVisit =
    !isNewVisitMode && initialCustomer?.visits?.[0]
      ? initialCustomer.visits[0]
      : undefined;

  const [name, setName] = useState<string>(initialCustomer?.name || '');
  const [age, setAge] = useState<string>(
    initialCustomer?.age !== undefined && initialCustomer.age !== ''
      ? String(initialCustomer.age)
      : ''
  );
  const [phone, setPhone] = useState<string>(initialCustomer?.phone || '');
  const [status, setStatus] = useState<OrderStatus>(
    initialCustomer?.status || 'Testing Only'
  );
  const [visitDate, setVisitDate] = useState<string>(
    existingVisit?.visitDate || new Date().toISOString().slice(0, 10)
  );
  const [rightEye, setRightEye] = useState<EyePrescription>(
    existingVisit?.rightEye || emptyEye()
  );
  const [leftEye, setLeftEye] = useState<EyePrescription>(
    existingVisit?.leftEye || emptyEye()
  );
  const [pd, setPd] = useState<string>(existingVisit?.pd || '');
  const [notes, setNotes] = useState<string>(existingVisit?.notes || '');
  const [saving, setSaving] = useState<boolean>(false);

  const duplicateCustomer = useMemo(() => {
    if (initialCustomer) return null;
    const normalizedInput = normalizeWhatsAppDigits(phone);
    if (normalizedInput.length < 7) return null;
    return (
      existingCustomers.find(
        (c) => normalizeWhatsAppDigits(c.phone) === normalizedInput
      ) || null
    );
  }, [initialCustomer, phone, existingCustomers]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSaving(true);

    const newVisit: Visit = {
      id: existingVisit?.id || `visit-${Date.now()}`,
      visitDate,
      rightEye,
      leftEye,
      pd,
      notes,
    };

    let visits: Visit[] = [];
    if (isNewVisitMode && initialCustomer?.visits) {
      visits = [newVisit, ...initialCustomer.visits];
    } else if (initialCustomer?.visits?.length) {
      visits = [newVisit, ...initialCustomer.visits.slice(1)];
    } else {
      visits = [newVisit];
    }

    const customerRecord: Customer = {
      id: initialCustomer?.id || `cust-${Date.now()}`,
      name: name.trim(),
      age: age ? Number(age) : '',
      phone: phone.trim(),
      status,
      visits,
    };

    await onSave(customerRecord);
    setSaving(false);
  };

  const renderEyeInputs = (
    title: string,
    eyeState: EyePrescription,
    setEyeState: React.Dispatch<React.SetStateAction<EyePrescription>>
  ) => (
    <div className="eye-form-section">
      <h4>{title}</h4>
      <div className="eye-inputs-4">
        <div className="form-group">
          <label>SPH</label>
          <input
            type="text"
            placeholder="-1.25"
            value={eyeState.sph}
            onChange={(e) => setEyeState({ ...eyeState, sph: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>CYL</label>
          <input
            type="text"
            placeholder="-0.50"
            value={eyeState.cyl}
            onChange={(e) => setEyeState({ ...eyeState, cyl: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>AXIS</label>
          <input
            type="text"
            placeholder="90"
            value={eyeState.axis}
            onChange={(e) => setEyeState({ ...eyeState, axis: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>ADD</label>
          <input
            type="text"
            placeholder="+1.50"
            value={eyeState.add}
            onChange={(e) => setEyeState({ ...eyeState, add: e.target.value })}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            {isNewVisitMode
              ? `New Eye Test — ${initialCustomer?.name}`
              : initialCustomer
                ? 'Edit Customer & Prescription'
                : 'Add New Customer'}
          </h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Customer Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Imran Siddiqui"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Age</label>
              <input
                type="number"
                min="1"
                max="120"
                placeholder="e.g. 34"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Mobile Number *</label>
              <input
                type="tel"
                required
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            {duplicateCustomer && (
              <div
                className="form-group full"
                role="alert"
                style={{
                  background: 'var(--warning-soft)',
                  border: '1px solid #fde68a',
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontSize: '0.85rem',
                  color: '#92400e',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <AlertTriangle size={16} />
                  <span>
                    This number already belongs to{' '}
                    <strong>{duplicateCustomer.name}</strong>.
                  </span>
                </span>
                {onSwitchToNewVisit && (
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() => onSwitchToNewVisit(duplicateCustomer)}
                  >
                    Add New Test for {duplicateCustomer.name}
                  </button>
                )}
              </div>
            )}

            <div className="form-group">
              <label>Order Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as OrderStatus)}
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Test / Visit Date</label>
              <input
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>PD (Pupillary Distance mm)</label>
              <input
                type="text"
                placeholder="e.g. 63"
                value={pd}
                onChange={(e) => setPd(e.target.value)}
              />
            </div>
          </div>

          {renderEyeInputs('Right Eye (OD)', rightEye, setRightEye)}
          {renderEyeInputs('Left Eye (OS)', leftEye, setLeftEye)}

          <div className="form-group" style={{ marginTop: 12 }}>
            <label>Frame / Lens Notes</label>
            <textarea
              rows={2}
              placeholder="e.g. Anti-glare blue cut, metal frame..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
