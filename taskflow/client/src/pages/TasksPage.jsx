import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ClipboardList, Plus, RefreshCw, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { getErrorMessage } from '../api/axios';
import { isOverdue } from '../utils/helpers';
import { PRIORITIES } from '../utils/constants';
import Spinner from '../components/common/Spinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import TaskCard from '../components/tasks/TaskCard';
import TaskFormModal from '../components/tasks/TaskFormModal';
import TaskDetailModal from '../components/tasks/TaskDetailModal';

const MODES = {
  mine: {
    title: 'My Tasks',
    subtitle: 'Tasks assigned to you',
    filter: (t, me) => t.assignedTo === me.id,
    empty: 'Nothing is assigned to you right now.',
  },
  all: {
    title: 'All Tasks',
    subtitle: 'Every task across the team',
    filter: () => true,
    empty: 'No tasks yet. Create the first one.',
  },
  assigned: {
    title: 'Assigned Tasks',
    subtitle: 'Tasks you assigned to other people',
    filter: (t, me) => t.assignedBy === me.id && t.assignedTo !== me.id,
    empty: "You haven't assigned any tasks to teammates yet.",
  },
};

const TABS = ['All', 'To Do', 'In Progress', 'Under Review', 'Completed', 'Overdue'];
const PRIORITY_RANK = { Urgent: 0, High: 1, Medium: 2, Low: 3 };
const SORTS = {
  due: { label: 'Due date', fn: (a, b) => new Date(a.dueDate) - new Date(b.dueDate) },
  priority: { label: 'Priority', fn: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] },
  newest: { label: 'Newest', fn: (a, b) => new Date(b.createdAt) - new Date(a.createdAt) },
};

export default function TasksPage({ mode = 'all' }) {
  const cfg = MODES[mode];
  const { user } = useAuth();
  const { tasks, users, loading, error, refresh, deleteTask } = useTasks();
  const [params, setParams] = useSearchParams();

  const search = params.get('search') || '';
  const setSearch = (value) => setParams(value ? { search: value } : {}, { replace: true });

  const [tab, setTab] = useState('All');
  const [priority, setPriority] = useState('');
  const [category, setCategory] = useState('');
  const [assignee, setAssignee] = useState('');
  const [sort, setSort] = useState('due');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const scoped = useMemo(() => tasks.filter((t) => cfg.filter(t, user)), [tasks, cfg, user]);
  const categories = useMemo(() => [...new Set(scoped.map((t) => t.category).filter(Boolean))].sort(), [scoped]);

  const counts = useMemo(() => {
    const c = { All: scoped.length, Overdue: scoped.filter((t) => isOverdue(t)).length };
    ['To Do', 'In Progress', 'Under Review', 'Completed'].forEach((s) => {
      c[s] = scoped.filter((t) => t.status === s).length;
    });
    return c;
  }, [scoped]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scoped
      .filter((t) => (tab === 'All' ? true : tab === 'Overdue' ? isOverdue(t) : t.status === tab))
      .filter((t) => !priority || t.priority === priority)
      .filter((t) => !category || t.category === category)
      .filter((t) => !assignee || t.assignedTo === assignee)
      .filter((t) => !q || t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q))
      .sort(SORTS[sort].fn);
  }, [scoped, tab, priority, category, assignee, search, sort]);

  const filtersActive = tab !== 'All' || priority || category || assignee || search;
  const clearFilters = () => {
    setTab('All');
    setPriority('');
    setCategory('');
    setAssignee('');
    setSearch('');
  };

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (task) => {
    setViewing(null);
    setEditing(task);
    setFormOpen(true);
  };
  const askDelete = (task) => {
    setViewing(null);
    setDeleting(task);
  };

  const confirmDelete = async () => {
    try {
      await deleteTask(deleting.id);
      toast.success('Task deleted');
      setDeleting(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{cfg.title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{cfg.subtitle}</p>
        </div>
        <button className="btn-primary" onClick={openNew}>
          <Plus size={17} /> New task
        </button>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === t
                ? 'bg-primary-500 text-white shadow-lift'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-night-800 dark:text-slate-300 dark:hover:bg-night-700'
            }`}
          >
            {t}
            <span className={`rounded-full px-1.5 text-[11px] ${tab === t ? 'bg-white/25' : 'bg-slate-100 dark:bg-night-700'}`}>
              {counts[t]}
            </span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="card grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input !pl-10" placeholder="Search tasks" aria-label="Search tasks" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input" aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
        <select className="input" aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        {mode === 'all' ? (
          <select className="input" aria-label="Filter by assignee" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
            <option value="">Everyone</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        ) : (
          <select className="input" aria-label="Sort tasks" value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>Sort: {s.label}</option>)}
          </select>
        )}
        {mode === 'all' && (
          <select className="input lg:col-start-5" aria-label="Sort tasks" value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>Sort: {s.label}</option>)}
          </select>
        )}
      </div>

      {/* List */}
      {loading && tasks.length === 0 ? (
        <div className="flex justify-center py-20"><Spinner size={28} className="text-primary-500" /></div>
      ) : error ? (
        <div className="card flex flex-col items-center gap-3 p-10 text-center">
          <p className="text-sm text-red-500">{error}</p>
          <button className="btn-primary" onClick={refresh}><RefreshCw size={16} /> Try again</button>
        </div>
      ) : visible.length === 0 ? (
        <div className="card flex flex-col items-center p-12 text-center">
          <span className="rounded-2xl bg-primary-50 p-4 text-primary-500 dark:bg-primary-500/10"><ClipboardList size={28} /></span>
          <p className="mt-4 font-semibold">{filtersActive ? 'No tasks match your filters' : 'No tasks here yet'}</p>
          <p className="mt-1 text-sm text-slate-500">{filtersActive ? 'Try removing a filter.' : cfg.empty}</p>
          {filtersActive ? (
            <button className="btn-ghost mt-4" onClick={clearFilters}>Clear filters</button>
          ) : (
            <button className="btn-primary mt-4" onClick={openNew}><Plus size={16} /> New task</button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((t) => (
            <TaskCard key={t.id} task={t} onOpen={setViewing} onEdit={openEdit} onDelete={askDelete} />
          ))}
          <p className="pt-1 text-center text-xs text-slate-400">
            Showing {visible.length} of {scoped.length} task{scoped.length === 1 ? '' : 's'}
          </p>
        </div>
      )}

      <TaskFormModal open={formOpen} task={editing} onClose={() => setFormOpen(false)} />
      <TaskDetailModal task={viewing} onClose={() => setViewing(null)} onEdit={openEdit} onDelete={askDelete} />
      <ConfirmDialog
        open={!!deleting}
        title="Delete task?"
        message={deleting ? `"${deleting.title}" will be permanently deleted. This can't be undone.` : ''}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
