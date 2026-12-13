import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bell, CheckCheck, CheckCircle2, Clock, RefreshCw, Trash2, UserPlus, X } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { timeAgo } from '../../utils/helpers';

export const TYPE_META = {
  assigned: { icon: UserPlus, cls: 'bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-300' },
  reminder: { icon: Clock, cls: 'bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400' },
  overdue: { icon: AlertTriangle, cls: 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400' },
  status: { icon: RefreshCw, cls: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400' },
  completed: { icon: CheckCircle2, cls: 'bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400' },
};

export default function NotificationDropdown() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, remove, clearAll } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        className="btn-ghost relative !p-2.5"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="card absolute right-0 z-50 mt-2 w-[calc(100vw-2rem)] max-w-sm animate-fadeUp overflow-hidden shadow-xl sm:w-96">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-night-700">
            <h3 className="text-sm font-semibold">Notifications</h3>
            <div className="flex items-center gap-1">
              <button
                onClick={markAllAsRead}
                disabled={unreadCount === 0}
                className="btn-ghost !px-2 !py-1 text-xs"
                title="Mark all as read"
              >
                <CheckCheck size={14} /> Read all
              </button>
              <button
                onClick={clearAll}
                disabled={notifications.length === 0}
                className="btn-ghost !px-2 !py-1 text-xs"
                title="Clear all"
              >
                <Trash2 size={14} /> Clear
              </button>
            </div>
          </div>

          <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto dark:divide-night-700">
            {notifications.length === 0 && (
              <li className="px-4 py-10 text-center text-sm text-slate-400">You're all caught up.</li>
            )}
            {notifications.slice(0, 6).map((n) => {
              const meta = TYPE_META[n.type] || TYPE_META.status;
              const Icon = meta.icon;
              return (
                <li
                  key={n.id}
                  className={`group flex gap-3 px-4 py-3 transition hover:bg-slate-50 dark:hover:bg-night-700/50 ${
                    n.isRead ? '' : 'bg-primary-50/50 dark:bg-primary-500/5'
                  }`}
                >
                  <span className={`mt-0.5 h-8 w-8 shrink-0 rounded-lg p-2 ${meta.cls}`}>
                    <Icon size={16} />
                  </span>
                  <button className="min-w-0 flex-1 text-left" onClick={() => markAsRead(n.id)}>
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      {n.title}
                      {!n.isRead && <span className="h-2 w-2 rounded-full bg-primary-500" />}
                    </p>
                    <p className="line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{n.message}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{timeAgo(n.createdAt)}</p>
                  </button>
                  <button
                    onClick={() => remove(n.id)}
                    className="self-start rounded p-1 text-slate-400 opacity-0 transition hover:text-red-500 group-hover:opacity-100 focus:opacity-100"
                    aria-label="Dismiss notification"
                  >
                    <X size={14} />
                  </button>
                </li>
              );
            })}
          </ul>

          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-slate-100 px-4 py-3 text-center text-sm font-semibold text-primary-600 transition hover:bg-slate-50 dark:border-night-700 dark:text-primary-300 dark:hover:bg-night-700/50"
          >
            View notification history
          </Link>
        </div>
      )}
    </div>
  );
}
