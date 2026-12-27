import React, { useState } from 'react';
import { X, Cloud, Trash2 } from 'lucide-react';
import { STORE_NAME } from '../../config/store';
import {
  getSavedFirebaseConfig,
  saveFirebaseConfig,
  clearSavedFirebaseConfig,
} from '../../firebase';

interface FirebaseModalProps {
  onClose: () => void;
}

export default function FirebaseModal({ onClose }: FirebaseModalProps) {
  const existing = getSavedFirebaseConfig();
  const [apiKey, setApiKey] = useState<string>(existing?.apiKey || '');
  const [authDomain, setAuthDomain] = useState<string>(
    existing?.authDomain || ''
  );
  const [projectId, setProjectId] = useState<string>(
    existing?.projectId || ''
  );
  const [storageBucket, setStorageBucket] = useState<string>(
    existing?.storageBucket || ''
  );
  const [messagingSenderId, setMessagingSenderId] = useState<string>(
    existing?.messagingSenderId || ''
  );
  const [appId, setAppId] = useState<string>(existing?.appId || '');

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    saveFirebaseConfig({
      apiKey: apiKey.trim(),
      authDomain: authDomain.trim(),
      projectId: projectId.trim(),
      storageBucket: storageBucket.trim(),
      messagingSenderId: messagingSenderId.trim(),
      appId: appId.trim(),
    });
    window.location.reload();
  };

  const handleDisconnect = () => {
    clearSavedFirebaseConfig();
    window.location.reload();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Connect Google Firebase (Free Cloud Sync)</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <p
          style={{
            fontSize: '0.88rem',
            color: 'var(--text-muted)',
            marginTop: 0,
          }}
        >
          Paste your Firebase Web App config below to sync all {STORE_NAME}{' '}
          customer records across devices with login protection. See{' '}
          <code>FIREBASE_SETUP.md</code> for the 5-minute setup guide.
        </p>

        <form onSubmit={handleSave} className="form-grid">
          <div className="form-group full">
            <label>apiKey *</label>
            <input
              required
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
            />
          </div>
          <div className="form-group">
            <label>authDomain *</label>
            <input
              required
              value={authDomain}
              onChange={(e) => setAuthDomain(e.target.value)}
              placeholder="your-store.firebaseapp.com"
            />
          </div>
          <div className="form-group">
            <label>projectId *</label>
            <input
              required
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              placeholder="your-store-id"
            />
          </div>
          <div className="form-group">
            <label>storageBucket</label>
            <input
              value={storageBucket}
              onChange={(e) => setStorageBucket(e.target.value)}
              placeholder="your-store.appspot.com"
            />
          </div>
          <div className="form-group">
            <label>messagingSenderId</label>
            <input
              value={messagingSenderId}
              onChange={(e) => setMessagingSenderId(e.target.value)}
            />
          </div>
          <div className="form-group full">
            <label>appId</label>
            <input
              value={appId}
              onChange={(e) => setAppId(e.target.value)}
              placeholder="1:123456:web:abcdef"
            />
          </div>

          <div
            className="modal-footer full"
            style={{ justifyContent: 'space-between' }}
          >
            {existing?.apiKey ? (
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleDisconnect}
              >
                <Trash2 size={16} />
                Disconnect Cloud
              </button>
            ) : (
              <span />
            )}

            <div className="action-group">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                <Cloud size={16} />
                Save &amp; Connect
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
