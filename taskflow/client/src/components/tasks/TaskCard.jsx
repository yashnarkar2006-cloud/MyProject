import { CalendarClock, Pencil, Tag, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTasks } from '../../context/TaskContext';
import { canChangeStatus, canDeleteTask, canEditTask } from '../../utils/permissions';
import { dueLabel, isOverdue } from '../../utils/helpers';
import { PRIORITY_COLORS } from '../../utils/constants';
import Avatar from '../common/Avatar';
import { PriorityBadge } from '../common/Badge';
import StatusSelect from './StatusSelect';

export default function TaskCard({ task, onOpen, onEdit, onDelete }) {
  const { user } = useAuth();
  const { getUser } = useTasks();
  const assignee = getUser(task.assignedTo);
  const assigner = getUser(task.assignedBy);
  const overdue = isOverdue(task);

  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn(task);
  };

  return (
    <article
      onClick={() => onOpen(task)}
      className="card card-hover flex cursor-pointer flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4"
    >
      <span className="hidden h-12 w-1 shrink-0 rounded-full sm:block" style={{ background: PRIORITY_COLORS[task.priority] }} />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className={`truncate text-sm font-semibold ${task.status === 'Completed' ? 'text-slate-400 line-through' : ''}`}>
            {task.title}
          </h3>
          <PriorityBadge priority={task.priority} />
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className={`inline-flex items-center gap-1 ${overdue ? 'font-semibold text-red-500' : ''}`}>
            <CalendarClock size={13} /> {dueLabel(task)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Tag size={13} /> {task.category}
          </span>
          {assigner && assigner.id !== assignee?.id && <span>Assigned by {assigner.name}</span>}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2" title={`Assigned to ${assignee?.name ?? 'unknown'}`}>
          <Avatar name={assignee?.name} src={assignee?.profileImage} size="sm" />
          <span className="hidden text-xs font-medium lg:inline">{assignee?.name}</span>
        </div>
        <StatusSelect task={task} editable={canChangeStatus(user, task)} />
        <div className="flex">
          {canEditTask(user, task) && (
            <button className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-primary-600 dark:hover:bg-night-700" onClick={stop(onEdit)} aria-label={`Edit ${task.title}`}>
              <Pencil size={16} />
            </button>
          )}
          {canDeleteTask(user, task) && (
            <button className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10" onClick={stop(onDelete)} aria-label={`Delete ${task.title}`}>
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
