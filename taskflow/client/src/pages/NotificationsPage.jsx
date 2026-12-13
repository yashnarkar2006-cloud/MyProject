import { useState } from 'react';
import { BellOff, CheckCheck, Trash2, X } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { TYPE_META } from '../components/notifications/NotificationDropdown';
import { timeAgo, formatDateTime } from '../utils/helpers';
import Card from '../components/common/Card';

export default function NotificationsPage() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, remove, clearAll } = useNotifications();
  const [filter, setFilter] = useState('all');

  const shown = filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="text-sm text-slate-500">{unreadCount} unread · {notifications.length} total</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={markAllAsRead} disabled={unreadCount === 0}>
            <CheckCheck size={16} /> Mark all read
          </button>
          <button className="btn-ghost !text-red-600" onClick={clearAll} disabled={notifications.length === 0}>
            <Trash2 size={16} /> Clear all
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        {['all', 'unread'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition ${
              filter === f
                ? 'bg-primary-500 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-night-800 dark:text-slate-300'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <Card>
        {shown.length === 0 ? (
          <div className="flex flex-col items-center py-14 text-slate-400">
            <BellOff size={32} />
            <p className="mt-3 text-sm">{filter === 'unread' ? 'No unread notifications.' : 'No notifications yet.'}</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-night-700">
            {shown.map((n) => {
              const meta = TYPE_META[n.type] || TYPE_META.status;
              const Icon = meta.icon;
              return (
                <li key={n.id} className="flex items-start gap-4 py-4">
                  <span className={`h-10 w-10 shrink-0 rounded-xl p-2.5 ${meta.cls}`}>
                    <Icon size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      {n.title}
                      {!n.isRead && <span className="h-2 w-2 rounded-full bg-primary-500" />}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{n.message}</p>
                    <p className="mt-1 text-xs text-slate-400" title={formatDateTime(n.createdAt)}>
                      {timeAgo(n.createdAt)}
                    </p>
                  </div>
                  {!n.isRead && (
                    <button className="btn-ghost !px-2.5 !py-1.5 text-xs" onClick={() => markAsRead(n.id)}>
                      Mark read
                    </button>
                  )}
                  <button
                    className="rounded p-1.5 text-slate-400 hover:text-red-500"
                    onClick={() => remove(n.id)}
                    aria-label="Delete notification"
                  >
                    <X size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
