import { Link } from 'react-router-dom';
import { AlertTriangle, CalendarClock, CheckCircle2, Clock3, ListChecks, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import StatCard from '../components/common/StatCard';
import Card from '../components/common/Card';
import Avatar from '../components/common/Avatar';
import ProgressBar from '../components/common/ProgressBar';
import Spinner from '../components/common/Spinner';
import { PriorityBadge } from '../components/common/Badge';
import { MemberChart, PriorityChart, StatusChart, WeeklyChart } from '../components/dashboard/Charts';
import { dueLabel, timeAgo } from '../utils/helpers';
import { PRIORITY_COLORS } from '../utils/constants';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { stats, activities, getUser, loading, error, refresh, tasks } = useTasks();

  if (loading && tasks.length === 0) {
    return (
      <div className="flex justify-center py-32">
        <Spinner size={32} className="text-primary-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card mx-auto mt-16 max-w-md p-8 text-center">
        <p className="text-sm text-red-500">{error}</p>
        <button className="btn-primary mt-4" onClick={refresh}>Try again</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="animate-fadeUp">
        <h1 className="text-2xl font-bold tracking-tight">
          {greeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Here's what's happening across your team today.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total Tasks" value={stats.total} icon={ListChecks} tone="indigo" delay={0} />
        <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} tone="green" delay={60} />
        <StatCard label="Pending" value={stats.pending} icon={Clock3} tone="blue" delay={120} />
        <StatCard label="Overdue" value={stats.overdue} icon={AlertTriangle} tone="red" delay={180} />
        <StatCard label="Due Today" value={stats.dueToday} icon={CalendarClock} tone="orange" delay={240} />
      </div>

      {/* Completion + weekly */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Completion rate" subtitle="Share of all tasks completed" delay={100}>
          <div className="flex flex-col items-center py-2">
            <div className="relative h-36 w-36">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" strokeWidth="12" className="stroke-slate-100 dark:stroke-night-700" />
                <circle
                  cx="60" cy="60" r="52" fill="none" strokeWidth="12" strokeLinecap="round"
                  stroke="#6366F1"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={2 * Math.PI * 52 * (1 - stats.completionRate / 100)}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">{stats.completionRate}%</span>
                <span className="text-[11px] text-slate-400">complete</span>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-500">
              {stats.completed} of {stats.total} tasks done
            </p>
          </div>
        </Card>

        <Card title="Weekly activity" subtitle="Tasks created vs completed, last 7 days" className="lg:col-span-2" delay={160}>
          <WeeklyChart data={stats.weekly} />
        </Card>
      </div>

      {/* Status / priority / members */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Tasks by status" delay={100}>
          <StatusChart data={stats.byStatus} />
        </Card>
        <Card title="Tasks by priority" delay={160}>
          <PriorityChart data={stats.byPriority} />
        </Card>
        <Card title="Team performance" subtitle="Completed vs pending per member" delay={220}>
          <MemberChart data={stats.members} />
        </Card>
      </div>

      {/* Upcoming + activity */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card
          title="Upcoming deadlines"
          delay={120}
          action={
            <Link to="/calendar" className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline dark:text-primary-300">
              Calendar <ArrowRight size={13} />
            </Link>
          }
        >
          <ul className="divide-y divide-slate-100 dark:divide-night-700">
            {stats.upcoming.map((t) => {
              const assignee = getUser(t.assignedTo);
              return (
                <li key={t.id} className="flex items-center gap-3 py-3">
                  <span className="h-9 w-1 rounded-full" style={{ background: PRIORITY_COLORS[t.priority] }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{t.title}</p>
                    <p className="text-xs text-slate-400">{dueLabel(t)}</p>
                  </div>
                  <PriorityBadge priority={t.priority} />
                  <Avatar name={assignee?.name} size="sm" />
                </li>
              );
            })}
            {stats.upcoming.length === 0 && <li className="py-6 text-center text-sm text-slate-400">No upcoming deadlines.</li>}
          </ul>
        </Card>

        <Card title="Recent activity" delay={180}>
          <ul className="space-y-4">
            {activities.map((a) => {
              const actor = getUser(a.userId);
              return (
                <li key={a.id} className="flex gap-3">
                  <Avatar name={actor?.name} size="sm" />
                  <div className="min-w-0 flex-1 text-sm">
                    <p>
                      <span className="font-semibold">{actor?.name ?? 'Someone'}</span>{' '}
                      <span className="text-slate-500">{a.action}</span>{' '}
                      <span className="font-medium">{a.taskTitle}</span>{' '}
                      <span className="text-slate-500">{a.detail}</span>
                    </p>
                    <p className="text-xs text-slate-400">{timeAgo(a.createdAt)}</p>
                  </div>
                </li>
              );
            })}
            {activities.length === 0 && <li className="py-6 text-center text-sm text-slate-400">No activity yet. Create a task to get started.</li>}
          </ul>
        </Card>
      </div>

      {/* Team progress */}
      <Card title="Team progress" subtitle="Completion rate by member" delay={200}>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {stats.members.map((m) => (
            <div key={m.id} className="flex items-center gap-3">
              <Avatar name={m.fullName} />
              <div className="flex-1">
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium">{m.fullName}</span>
                  <span className="text-slate-400">{m.rate}%</span>
                </div>
                <ProgressBar value={m.rate} />
                <p className="mt-1 text-[11px] text-slate-400">
                  {m.completed} done · {m.pending} pending
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
