import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import { Plus, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTasks } from '../../context/TaskContext';
import { getErrorMessage, getFieldErrors } from '../../api/axios';
import { canManage } from '../../utils/permissions';
import { reminderLabel } from '../../utils/helpers';
import { PRIORITIES, STATUSES } from '../../utils/constants';
import Modal from '../common/Modal';
import Field from '../common/Field';
import Spinner from '../common/Spinner';

const PRESETS = [1440, 720, 60]; // 1 day, 12 hours, 1 hour
const UNIT_MINUTES = { minutes: 1, hours: 60, days: 1440 };
const toLocalInput = (d) => (d ? format(new Date(d), "yyyy-MM-dd'T'HH:mm") : '');
const toDateInput = (d) => (d ? format(new Date(d), 'yyyy-MM-dd') : '');

const blank = (user) => ({
  title: '',
  description: '',
  category: '',
  priority: 'Medium',
  status: 'To Do',
  assignedTo: user?.id || '',
  startDate: toDateInput(new Date()),
  dueDate: '',
  reminders: PRESETS,
});

const fromTask = (t) => ({
  title: t.title,
  description: t.description || '',
  category: t.category || '',
  priority: t.priority,
  status: t.status,
  assignedTo: t.assignedTo,
  startDate: toDateInput(t.startDate),
  dueDate: toLocalInput(t.dueDate),
  reminders: t.reminders || [],
});

function validate(v) {
  const e = {};
  if (!v.title.trim()) e.title = 'Title is required';
  else if (v.title.trim().length > 120) e.title = 'Keep the title under 120 characters';
  if (!v.dueDate) e.dueDate = 'Due date is required';
  if (v.startDate && v.dueDate && new Date(v.dueDate) < new Date(v.startDate)) {
    e.dueDate = 'Due date cannot be before the start date';
  }
  if (!v.assignedTo) e.assignedTo = 'Choose who this is assigned to';
  if (v.description.length > 2000) e.description = 'Description is too long';
  return e;
}

export default function TaskFormModal({ open, task, onClose }) {
  const { user } = useAuth();
  const { users, tasks, createTask, updateTask } = useTasks();
  const editing = !!task;
  const manager = canManage(user);

  const [values, setValues] = useState(blank(user));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [customAmount, setCustomAmount] = useState('');
  const [customUnit, setCustomUnit] = useState('hours');

  // Reset the form every time it is opened.
  useEffect(() => {
    if (open) {
      setValues(task ? fromTask(task) : blank(user));
      setErrors({});
      setCustomAmount('');
    }
  }, [open, task, user]);

  const categories = [...new Set(tasks.map((t) => t.category).filter(Boolean))];

  const set = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };
  const onChange = (e) => set(e.target.name, e.target.value);

  const toggleReminder = (m) =>
    set('reminders', values.reminders.includes(m) ? values.reminders.filter((x) => x !== m) : [...values.reminders, m]);

  const addCustom = () => {
    const minutes = Math.round(Number(customAmount) * UNIT_MINUTES[customUnit]);
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 43200) {
      setErrors((er) => ({ ...er, reminders: 'Enter a reminder between 1 minute and 30 days' }));
      return;
    }
    if (!values.reminders.includes(minutes)) set('reminders', [...values.reminders, minutes]);
    setCustomAmount('');
    setErrors((er) => ({ ...er, reminders: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    const payload = {
      title: values.title.trim(),
      description: values.description,
      category: values.category.trim() || 'General',
      priority: values.priority,
      status: values.status,
      assignedTo: values.assignedTo,
      startDate: values.startDate ? new Date(values.startDate).toISOString() : undefined,
      dueDate: new Date(values.dueDate).toISOString(),
      reminders: [...values.reminders].sort((a, b) => b - a),
    };

    setSaving(true);
    try {
      if (editing) await updateTask(task.id, payload);
      else await createTask(payload);
      toast.success(editing ? 'Task updated' : 'Task created');
      onClose();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={saving ? () => {} : onClose} title={editing ? 'Edit task' : 'New task'} wide>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Title" name="title" placeholder="What needs to be done?" value={values.title} onChange={onChange} error={errors.title} maxLength={120} autoFocus />

        <Field label="Description" name="description" error={errors.description}>
          <textarea id="description" name="description" rows={3} className="input resize-none" placeholder="Add details, links or acceptance criteria"
            value={values.description} onChange={onChange} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Priority" name="priority" error={errors.priority}>
            <select id="priority" name="priority" className="input" value={values.priority} onChange={onChange}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </Field>
          <Field label="Status" name="status" error={errors.status}>
            <select id="status" name="status" className="input" value={values.status} onChange={onChange}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>

          <Field label="Assign to" name="assignedTo" error={errors.assignedTo}>
            <select id="assignedTo" name="assignedTo" className="input" value={values.assignedTo} onChange={onChange} disabled={!manager && !editing}>
              {(manager || editing ? users : users.filter((u) => u.id === user.id)).map((u) => (
                <option key={u.id} value={u.id}>{u.name}{u.id === user.id ? ' (me)' : ''}</option>
              ))}
            </select>
            {!manager && (
              <p className="mt-1 text-xs text-slate-400">Only admins and managers can assign tasks to others.</p>
            )}
          </Field>
          <Field label="Category" name="category" error={errors.category}>
            <input id="category" name="category" list="task-categories" className="input" placeholder="e.g. Design, Backend"
              value={values.category} onChange={onChange} maxLength={40} />
            <datalist id="task-categories">
              {categories.map((c) => <option key={c} value={c} />)}
            </datalist>
          </Field>

          <Field label="Start date" name="startDate" type="date" value={values.startDate} onChange={onChange} error={errors.startDate} />
          <Field label="Due date & time" name="dueDate" type="datetime-local" value={values.dueDate} onChange={onChange} error={errors.dueDate} />
        </div>

        <div>
          <span className="label">Remind me</span>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => toggleReminder(m)}
                aria-pressed={values.reminders.includes(m)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  values.reminders.includes(m)
                    ? 'border-primary-500 bg-primary-500 text-white'
                    : 'border-slate-200 text-slate-600 hover:border-primary-300 dark:border-night-700 dark:text-slate-300'
                }`}
              >
                {reminderLabel(m)}
              </button>
            ))}
            {values.reminders.filter((m) => !PRESETS.includes(m)).map((m) => (
              <span key={m} className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 dark:bg-primary-500/10 dark:text-primary-200">
                {reminderLabel(m)}
                <button type="button" onClick={() => toggleReminder(m)} aria-label={`Remove ${reminderLabel(m)}`}>
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input type="number" min="1" className="input !w-24" placeholder="Custom" aria-label="Custom reminder amount"
              value={customAmount} onChange={(e) => setCustomAmount(e.target.value)} />
            <select className="input !w-28" aria-label="Custom reminder unit" value={customUnit} onChange={(e) => setCustomUnit(e.target.value)}>
              <option>minutes</option>
              <option>hours</option>
              <option>days</option>
            </select>
            <button type="button" className="btn-ghost" onClick={addCustom}>
              <Plus size={15} /> Add
            </button>
          </div>
          {errors.reminders && <p className="error-text">{errors.reminders}</p>}
          <p className="mt-1.5 text-xs text-slate-400">Reminders are delivered automatically once notifications go live in the next phase.</p>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-night-700">
          <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving && <Spinner />}
            {editing ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
