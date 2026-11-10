import { useEffect, useState } from 'react';
import orderAdminApi from '../api/orderAdminApi';

// What needs staff attention (orders to call, payments to check, refunds...).
// One request shared by the sidebar badge and the header bell, refreshed every minute
// and right after staff change an order (refreshOrderSummary()).
let current = null;
const listeners = new Set();
let timer = null;

const notify = () => listeners.forEach((fn) => fn(current));

export const refreshOrderSummary = async () => {
  try {
    current = await orderAdminApi.summary();
    notify();
  } catch {
    // not allowed (no order.view) or offline: keep the last value
  }
};

export default function useOrderSummary() {
  const [summary, setSummary] = useState(current);

  useEffect(() => {
    listeners.add(setSummary);
    if (listeners.size === 1) {
      refreshOrderSummary();
      timer = setInterval(refreshOrderSummary, 60000);
    }
    return () => {
      listeners.delete(setSummary);
      if (listeners.size === 0) {
        clearInterval(timer);
        current = null; // left the admin (e.g. signed out): don't show old numbers to the next user
      }
    };
  }, []);

  return summary;
}
