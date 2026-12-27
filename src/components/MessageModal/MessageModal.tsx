import { useState, useEffect } from 'react';
import { X, MessageCircle, Smartphone, Copy, Check } from 'lucide-react';
import {
  MESSAGE_TEMPLATES,
  generateMessage,
  buildWhatsAppUrl,
  buildSmsUrl,
} from '../../utils/messaging';
import type { Customer, MessageTemplateId } from '../../types';

interface MessageModalProps {
  customer: Customer | null;
  onClose: () => void;
}

export default function MessageModal({ customer, onClose }: MessageModalProps) {
  const latestVisit = customer?.visits?.[0];
  const [templateId, setTemplateId] = useState<MessageTemplateId>(
    customer?.status === 'Ready for Pickup' ? 'ready' : 'prescription'
  );
  const [messageText, setMessageText] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (customer) {
      setMessageText(generateMessage(templateId, customer, latestVisit));
    }
  }, [templateId, customer, latestVisit]);

  if (!customer) return null;

  const whatsappUrl = buildWhatsAppUrl(customer.phone, messageText);
  const smsUrl = buildSmsUrl(customer.phone, messageText);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Send Message to {customer.name}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="form-group" style={{ marginBottom: 12 }}>
          <label>Customer Mobile</label>
          <input type="text" value={customer.phone} readOnly />
        </div>

        <div className="form-group" style={{ marginBottom: 12 }}>
          <label>Message Template</label>
          <select
            value={templateId}
            onChange={(e) => setTemplateId(e.target.value as MessageTemplateId)}
          >
            {MESSAGE_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Message Preview (you can edit before sending)</label>
          <textarea
            rows={8}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
          />
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCopy}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Copied!' : 'Copy Text'}
          </button>

          <div className="action-group">
            <a
              href={smsUrl}
              className="btn btn-sms"
              onClick={() => setTimeout(onClose, 300)}
            >
              <Smartphone size={16} />
              Send Normal Message
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
              onClick={() => setTimeout(onClose, 300)}
            >
              <MessageCircle size={16} />
              Send on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
