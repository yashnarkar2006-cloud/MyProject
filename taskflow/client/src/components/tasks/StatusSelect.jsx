import { useState } from 'react';
import { toast } from 'react-toastify';
import { useTasks } from '../../context/TaskContext';
import { getErrorMessage } from '../../api/axios';
import { STATUSES, STATUS_BADGE } from '../../utils/constants';
import { StatusBadge } from '../common/Badge';

// Inline status changer. Falls back to a plain badge when the user may not change the status.
export default function StatusSelect({ task, editable }) {
  const { updateTask } = useTasks();
  const [busy, setBusy] = useState(false);

  if (!editable) return <StatusBadge status={task.status} />;

  const onChange = async (e) => {
    setBusy(true);
    try {
      await updateTask(task.id, { status: e.target.value });
      toast.success(`Moved to ${e.target.value}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <select
      value={task.status}
      onChange={onChange}
      disabled={busy}
      aria-label={`Status for ${task.title}`}
      onClick={(e) => e.stopPropagation()}
      className={`cursor-pointer rounded-full border-0 px-2.5 py-1 text-xs font-semibold outline-none transition focus:ring-2 focus:ring-primary-500/30 disabled:opacity-60 ${STATUS_BADGE[task.status]}`}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s} className="bg-white text-slate-800">
          {s}
        </option>
      ))}
    </select>
  );
}
