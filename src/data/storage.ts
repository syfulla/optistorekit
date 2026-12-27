import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  orderBy,
  query,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';
import { STORE_SLUG } from '../config/store';
import type { Customer } from '../types';

const LOCAL_STORAGE_KEY = `optistorekit_customers_${STORE_SLUG}_v1`;

const SAMPLE_CUSTOMERS: Customer[] = [
  {
    id: 'cust-sample-1',
    name: 'Ayaan Khan',
    age: 29,
    phone: '+91 98765 43210',
    status: 'Ready for Pickup',
    updatedAt: '2026-12-20T10:30:00.000Z',
    visits: [
      {
        id: 'visit-101',
        visitDate: '2026-12-20',
        rightEye: { sph: '-1.50', cyl: '-0.50', axis: '90', add: '' },
        leftEye: { sph: '-1.75', cyl: '-0.25', axis: '85', add: '' },
        pd: '63',
        notes: 'Blue-cut anti-glare lens, black rectangular frame',
        advancePaid: 800,
        amountDue: 1200,
        paymentSettled: false,
      },
    ],
  },
  {
    id: 'cust-sample-2',
    name: 'Fatima Begum',
    age: 48,
    phone: '+91 98111 22334',
    status: 'Delivered',
    updatedAt: '2026-04-12T14:00:00.000Z',
    visits: [
      {
        id: 'visit-102',
        visitDate: '2026-04-12',
        rightEye: { sph: '+1.25', cyl: '', axis: '', add: '+1.75' },
        leftEye: { sph: '+1.00', cyl: '-0.25', axis: '180', add: '+1.75' },
        pd: '61',
        notes: 'Progressive lens — due for 6-month checkup',
        advancePaid: 1500,
        amountDue: 0,
        paymentSettled: true,
      },
    ],
  },
  {
    id: 'cust-sample-3',
    name: 'Rohan Sharma',
    age: 22,
    phone: '+91 91234 56789',
    status: 'Testing Only',
    updatedAt: '2026-12-23T16:15:00.000Z',
    visits: [
      {
        id: 'visit-103',
        visitDate: '2026-12-23',
        rightEye: { sph: '-0.75', cyl: '', axis: '', add: '' },
        leftEye: { sph: '-0.50', cyl: '', axis: '', add: '' },
        pd: '64',
        notes: 'Mild myopia, advised computer glasses',
      },
    ],
  },
];

export async function fetchCustomers(useCloud: boolean): Promise<Customer[]> {
  if (useCloud && isFirebaseConfigured && db) {
    const q = query(collection(db, 'customers'), orderBy('updatedAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({
      ...(d.data() as Omit<Customer, 'id'>),
      id: d.id,
    }));
  }

  const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(SAMPLE_CUSTOMERS));
    return SAMPLE_CUSTOMERS;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Customer[]) : [];
  } catch {
    return [];
  }
}

export async function saveCustomerRecord(
  customer: Customer,
  useCloud: boolean
): Promise<Customer> {
  const record: Customer = {
    ...customer,
    updatedAt: new Date().toISOString(),
  };

  if (useCloud && isFirebaseConfigured && db) {
    await setDoc(doc(db, 'customers', record.id), record);
    return record;
  }

  const existing = await fetchCustomers(false);
  const idx = existing.findIndex((c) => c.id === record.id);
  const updated =
    idx >= 0
      ? existing.map((c) => (c.id === record.id ? record : c))
      : [record, ...existing];
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  return record;
}

export async function deleteCustomerRecord(
  customerId: string,
  useCloud: boolean
): Promise<void> {
  if (useCloud && isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'customers', customerId));
    return;
  }

  const existing = await fetchCustomers(false);
  const updated = existing.filter((c) => c.id !== customerId);
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
}
