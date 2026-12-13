import { BellRing, CalendarClock, CalendarPlus, Pencil, Tag, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTasks } from '../../context/TaskContext';
import { canChangeStatus, canDeleteTask, canEditTask } from '../../utils/permissions';
import { dueLabel, formatDate, formatDateTime, isOverdue, reminderLabel } from '../../utils/helpers';
import Modal from '../common/Modal';
import Avatar from '../common/Avatar';
import { PriorityBadge } from '../common/Badge';
import StatusSelect from './StatusSelect';

function Person({ label, person }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
      <div className="flex items-center gap-2.5">
        <Avatar name={person?.name} src={person?.profileImage} />
        <div className="leading-tight">
          <p className="text-sm font-semibold">{person?.name ?? 'Unknown user'}</p>
          <p className="text-xs capitalize text-slate-400">{person?.role}</p>
        </div>
      </div>
    </div>
  );
}

export default function TaskDetailModal({ task, onClose, onEdit, onDelete }) {
  const { user } = useAuth();
  const { getUser, tasks } = useTasks();
  // Read the live copy so a status change made in the modal shows immediately.
  const live = task ? tasks.find((t) => t.id === task.id) : null;

  if (!live) return <Modal open={false} onClose={onClose} />;

  return (
    <Modal open onClose={onClose} title="Task details" wide>
      <div className="space-y-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <PriorityBadge priority={live.priority} />
            <StatusSelect task={live} editable={canChangeStatus(user, live)} />
          </div>
          <h3 className="mt-3 text-xl font-bold">{live.title}</h3>
          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">
            {live.description || 'No description provided.'}
          </p>
        </div>

        <div className="grid gap-4 rounded-xl bg-slate-50 p-4 dark:bg-night-900 sm:grid-cols-2">
          <Person label="Assigned to" person={getUser(live.assignedTo)} />
          <Person label="Assigned by" person={getUser(live.assignedBy)} />
        </div>

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <CalendarPlus size={16} className="text-slate-400" />
            <dt className="text-slate-500">Starts</dt>
            <dd className="font-medium">{formatDate(live.startDate)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <CalendarClock size={16} className={isOverdue(live) ? 'text-red-500' : 'text-slate-400'} />
            <dt className="text-slate-500">Due</dt>
            <dd className={`font-medium ${isOverdue(live) ? 'text-red-500' : ''}`}>
              {formatDateTime(live.dueDate)} · {dueLabel(live)}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <Tag size={16} className="text-slate-400" />
            <dt className="text-slate-500">Category</dt>
            <dd className="font-medium">{live.category}</dd>
          </div>
          <div className="flex items-center gap-2">
            <CalendarPlus size={16} className="text-slate-400" />
            <dt className="text-slate-500">Created</dt>
            <dd className="font-medium">{formatDate(live.createdAt)}</dd>
          </div>
        </dl>

        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
            <BellRing size={13} /> Reminders
          </p>
          {live.reminders?.length ? (
            <div className="flex flex-wrap gap-2">
              {[...live.reminders].sort((a, b) => b - a).map((m) => (
                <span key={m} className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-500/10 dark:text-primary-200">
                  {reminderLabel(m)}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">No reminders set.</p>
          )}
        </div>

        {(canEditTask(user, live) || canDeleteTask(user, live)) && (
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-night-700">
            {canDeleteTask(user, live) && (
              <button className="btn-ghost !text-red-600" onClick={() => onDelete(live)}>
                <Trash2 size={16} /> Delete
              </button>
            )}
            {canEditTask(user, live) && (
              <button className="btn-primary" onClick={() => onEdit(live)}>
                <Pencil size={16} /> Edit
              </button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
