import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  fetchCustomers,
  saveCustomerRecord,
  deleteCustomerRecord,
} from '../data/storage';
import {
  isDueForCheckup,
  hasPaymentDue,
  isPaymentSettled,
} from '../utils/messaging';
import type { Customer } from '../types';

export interface CustomerStats {
  total: number;
  ready: number;
  due: number;
  ordered: number;
  paymentDue: number;
  paymentSettled: number;
}

export function useCustomers(
  authReady: boolean,
  isAuthenticated: boolean,
  isFirebaseConfigured: boolean,
  useCloud: boolean
) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!authReady) return;
    if (isFirebaseConfigured && !isAuthenticated) {
      setLoading(false);
      return;
    }

    let mounted = true;
    setLoading(true);
    fetchCustomers(useCloud)
      .then((data) => {
        if (mounted) setCustomers(data);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [authReady, isAuthenticated, isFirebaseConfigured, useCloud]);

  const saveCustomer = useCallback(
    async (record: Customer): Promise<Customer> => {
      const saved = await saveCustomerRecord(record, useCloud);
      setCustomers((prev) => {
        const exists = prev.some((c) => c.id === saved.id);
        return exists
          ? prev.map((c) => (c.id === saved.id ? saved : c))
          : [saved, ...prev];
      });
      return saved;
    },
    [useCloud]
  );

  const deleteCustomer = useCallback(
    async (customerId: string): Promise<void> => {
      await deleteCustomerRecord(customerId, useCloud);
      setCustomers((prev) => prev.filter((c) => c.id !== customerId));
    },
    [useCloud]
  );

  const stats: CustomerStats = useMemo(() => {
    const ready = customers.filter(
      (c) => c.status === 'Ready for Pickup'
    ).length;
    const due = customers.filter((c) =>
      isDueForCheckup(c.visits?.[0]?.visitDate)
    ).length;
    const ordered = customers.filter((c) => c.status === 'Ordered').length;
    const paymentDue = customers.filter((c) =>
      hasPaymentDue(c.visits?.[0])
    ).length;
    const paymentSettled = customers.filter((c) =>
      isPaymentSettled(c.visits?.[0])
    ).length;
    return {
      total: customers.length,
      ready,
      due,
      ordered,
      paymentDue,
      paymentSettled,
    };
  }, [customers]);

  return {
    customers,
    loading,
    stats,
    saveCustomer,
    deleteCustomer,
  };
}
