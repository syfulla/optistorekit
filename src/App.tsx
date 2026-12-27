import React, { useState, useEffect, useMemo } from 'react';
import { Eye, Plus, Search, Download, Cloud, LogOut } from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from './firebase';
import { STORE_NAME, STORE_TAGLINE } from './config/store';
import { useCustomers } from './hooks/useCustomers';
import { isDueForCheckup, exportCustomersToCsv } from './utils/messaging';
import type { Customer } from './types';
import CustomerCard from './components/CustomerCard';
import CustomerFormModal from './components/CustomerFormModal';
import MessageModal from './components/MessageModal';
import HistoryPrintModal from './components/HistoryPrintModal';
import FirebaseModal from './components/FirebaseModal';

type FilterTab = 'all' | 'ready' | 'due';

interface FormModalState {
  open: boolean;
  customer: Customer | null;
  isNewVisit: boolean;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(!isFirebaseConfigured);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const [formState, setFormState] = useState<FormModalState>({
    open: false,
    customer: null,
    isNewVisit: false,
  });
  const [messageCustomer, setMessageCustomer] = useState<Customer | null>(null);
  const [historyCustomer, setHistoryCustomer] = useState<Customer | null>(null);
  const [showFirebaseModal, setShowFirebaseModal] = useState<boolean>(false);

  const useCloud = isFirebaseConfigured && Boolean(user);
  const { customers, loading, stats, saveCustomer, deleteCustomer } =
    useCustomers(authReady, Boolean(user), isFirebaseConfigured, useCloud);

  useEffect(() => {
    document.title = `${STORE_NAME} — ${STORE_TAGLINE}`;
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!auth) return;
    setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Invalid email or password';
      setAuthError(message);
    }
  };

  const handleSaveCustomer = async (record: Customer) => {
    await saveCustomer(record);
    setFormState({ open: false, customer: null, isNewVisit: false });
  };

  const handleDeleteCustomer = async (customer: Customer) => {
    if (!window.confirm(`Delete record for ${customer.name}?`)) return;
    await deleteCustomer(customer.id);
  };

  const filteredCustomers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return customers.filter((c) => {
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        String(c.phone).toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (activeTab === 'ready') return c.status === 'Ready for Pickup';
      if (activeTab === 'due') return isDueForCheckup(c.visits?.[0]?.visitDate);
      return true;
    });
  }, [customers, searchTerm, activeTab]);

  if (!authReady) {
    return <div className="main-content">Loading {STORE_NAME}...</div>;
  }

  if (isFirebaseConfigured && !user) {
    return (
      <div className="app-shell">
        <div className="login-card">
          <div className="brand" style={{ marginBottom: 20 }}>
            <div className="brand-icon">
              <Eye size={22} />
            </div>
            <div>
              <h1>{STORE_NAME}</h1>
              <p>Staff Portal Login</p>
            </div>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'grid', gap: 12 }}>
            <div className="form-group">
              <label>Staff Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@yourstore.com"
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            {authError && (
              <div style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>
                {authError}
              </div>
            )}
            <button type="submit" className="btn btn-primary">
              Sign In
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowFirebaseModal(true)}
            >
              Firebase Settings
            </button>
          </form>
        </div>

        {showFirebaseModal && (
          <FirebaseModal onClose={() => setShowFirebaseModal(false)} />
        )}
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-icon">
              <Eye size={22} />
            </div>
            <div>
              <h1>{STORE_NAME}</h1>
              <p>{STORE_TAGLINE}</p>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              className="btn btn-secondary"
              onClick={() => exportCustomersToCsv(customers)}
              disabled={customers.length === 0}
            >
              <Download size={16} />
              Export CSV
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => setShowFirebaseModal(true)}
            >
              <Cloud size={16} />
              {useCloud ? 'Firebase Connected' : 'Connect Firebase'}
            </button>

            {useCloud && auth && (
              <button
                className="btn btn-secondary"
                onClick={() => {
                  if (auth) signOut(auth);
                }}
              >
                <LogOut size={16} />
                Sign Out
              </button>
            )}

            <button
              className="btn btn-primary"
              onClick={() =>
                setFormState({ open: true, customer: null, isNewVisit: false })
              }
            >
              <Plus size={16} />
              Add Customer
            </button>
          </div>
        </div>
      </header>

      <main className="main-content no-print">
        <div className={`mode-banner ${useCloud ? 'cloud' : ''}`}>
          <span>
            {useCloud
              ? `Cloud Sync Active (Firebase) — Signed in as ${user?.email}`
              : 'Local Demo Mode: Records are saved in this browser. Click "Connect Firebase" anytime for free cloud sync & login.'}
          </span>
        </div>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Customers</div>
            <div className="stat-value">{stats.total}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Ready for Pickup</div>
            <div className="stat-value" style={{ color: 'var(--whatsapp)' }}>
              {stats.ready}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Glasses Ordered</div>
            <div className="stat-value" style={{ color: 'var(--sms)' }}>
              {stats.ordered}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Due for Checkup (6+ mo)</div>
            <div className="stat-value" style={{ color: 'var(--warning)' }}>
              {stats.due}
            </div>
          </div>
        </section>

        <section className="toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search by customer name or mobile number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-tabs">
            <button
              className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              All ({stats.total})
            </button>
            <button
              className={`tab-btn ${activeTab === 'ready' ? 'active' : ''}`}
              onClick={() => setActiveTab('ready')}
            >
              Ready ({stats.ready})
            </button>
            <button
              className={`tab-btn ${activeTab === 'due' ? 'active' : ''}`}
              onClick={() => setActiveTab('due')}
            >
              Due for Checkup ({stats.due})
            </button>
          </div>
        </section>

        {loading ? (
          <div className="empty-state">Loading customer records...</div>
        ) : filteredCustomers.length === 0 ? (
          <div className="empty-state">
            No matching customers found. Click <strong>Add Customer</strong> to
            create a record.
          </div>
        ) : (
          <section className="customer-list">
            {filteredCustomers.map((customer) => (
              <CustomerCard
                key={customer.id}
                customer={customer}
                onMessage={setMessageCustomer}
                onHistory={setHistoryCustomer}
                onNewVisit={(c) =>
                  setFormState({ open: true, customer: c, isNewVisit: true })
                }
                onEdit={(c) =>
                  setFormState({ open: true, customer: c, isNewVisit: false })
                }
                onDelete={handleDeleteCustomer}
              />
            ))}
          </section>
        )}
      </main>

      {formState.open && (
        <CustomerFormModal
          initialCustomer={formState.customer}
          isNewVisitMode={formState.isNewVisit}
          existingCustomers={customers}
          onSwitchToNewVisit={(c) =>
            setFormState({ open: true, customer: c, isNewVisit: true })
          }
          onSave={handleSaveCustomer}
          onClose={() =>
            setFormState({ open: false, customer: null, isNewVisit: false })
          }
        />
      )}

      {messageCustomer && (
        <MessageModal
          customer={messageCustomer}
          onClose={() => setMessageCustomer(null)}
        />
      )}

      {historyCustomer && (
        <HistoryPrintModal
          customer={historyCustomer}
          onAddVisit={(c) =>
            setFormState({ open: true, customer: c, isNewVisit: true })
          }
          onClose={() => setHistoryCustomer(null)}
        />
      )}

      {showFirebaseModal && (
        <FirebaseModal onClose={() => setShowFirebaseModal(false)} />
      )}
    </div>
  );
}
