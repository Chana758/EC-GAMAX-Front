
import { useCallback, useSyncExternalStore } from 'react';

// 1. Key used to save the sidebar state in localStorage
const KEY = 'admin-sidebar-collapsed';

// 2. Store callbacks for components that need sidebar updates
const listeners = new Set();

// 3. Read the saved sidebar state from localStorage
const read = () => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};

// 4. Shared state used by AdminHeader and AdminSidebar
let state = read();

// 5. Subscribe to changes in the shared state
const subscribe = (callback) => {
  listeners.add(callback);

  // Remove the callback when the component unsubscribes
  return () => listeners.delete(callback);
};

// 6. Update the state, save it, and notify subscribers
const setState = (value) => {
  state = value;

  try {
    localStorage.setItem(KEY, value ? '1' : '0');
  } catch {
    // Keep the state in memory if localStorage is unavailable
  }

  // Notify all subscribed components about the update
  listeners.forEach((callback) => callback());
};

// 7. Custom hook for managing sidebar collapse state
export default function useSidebarCollapse() {
  const collapsed = useSyncExternalStore(
    subscribe,
    () => state,
    () => false
  );

  // Toggle between collapsed and expanded states
  const toggle = useCallback(() => {
    setState(!state);
  }, []);

  return {
    collapsed,
    toggle,
    setCollapsed: setState,
  };
}
