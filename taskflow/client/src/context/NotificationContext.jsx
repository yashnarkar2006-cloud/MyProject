import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from './AuthContext';
import { notificationService } from '../services/notificationService';
import { getErrorMessage } from '../api/axios';

const NotificationContext = createContext(null);

// Until Socket.IO is added (Phase 3) the list is refreshed every 30 seconds
// and whenever the browser tab becomes visible again.
const POLL_MS = 30000;

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);

  const load = useCallback(async () => {
    try {
      const data = await notificationService.list();
      setNotifications(data.notifications);
    } catch {
      /* keep the previous list; polling will retry */
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return undefined;
    }
    load();
    const timer = setInterval(load, POLL_MS);
    const onVisible = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [user?.id, load]); // eslint-disable-line react-hooks/exhaustive-deps

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // Each action updates the UI first, then rolls back by reloading if the server rejects it.
  const run = async (optimistic, request) => {
    optimistic();
    try {
      await request();
    } catch (err) {
      toast.error(getErrorMessage(err));
      load();
    }
  };

  const markAsRead = (id) =>
    run(
      () => setNotifications((l) => l.map((n) => (n.id === id ? { ...n, isRead: true } : n))),
      () => notificationService.markRead(id)
    );

  const markAllAsRead = () =>
    run(
      () => setNotifications((l) => l.map((n) => ({ ...n, isRead: true }))),
      () => notificationService.markAllRead()
    );

  const remove = (id) =>
    run(
      () => setNotifications((l) => l.filter((n) => n.id !== id)),
      () => notificationService.remove(id)
    );

  const clearAll = () =>
    run(
      () => setNotifications([]),
      () => notificationService.clear()
    );

  return (
    <NotificationContext.Provider
      value={{ notifications, unreadCount, reload: load, markAsRead, markAllAsRead, remove, clearAll }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider');
  return ctx;
};
