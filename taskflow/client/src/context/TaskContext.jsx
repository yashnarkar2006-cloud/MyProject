import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { addDays, format, startOfDay, subDays } from 'date-fns';
import { useAuth } from './AuthContext';
import { taskService } from '../services/taskService';
import { userService } from '../services/userService';
import { activityService } from '../services/activityService';
import { getErrorMessage } from '../api/axios';
import { isCompleted, isDueToday, isOverdue, percent } from '../utils/helpers';
import { PRIORITIES, STATUSES } from '../utils/constants';

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refreshActivities = useCallback(async () => {
    try {
      setActivities(await activityService.list(8));
    } catch {
      /* the feed is non-critical */
    }
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [t, u, a] = await Promise.all([taskService.list(), userService.list(), activityService.list(8)]);
      setTasks(t);
      setUsers(u);
      setActivities(a);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // Load data when a user logs in; clear everything when they log out.
  useEffect(() => {
    if (user) refresh();
    else {
      setTasks([]);
      setUsers([]);
      setActivities([]);
      setError(null);
    }
  }, [user?.id, refresh]); // eslint-disable-line react-hooks/exhaustive-deps

  const createTask = async (payload) => {
    const task = await taskService.create(payload);
    setTasks((list) => [...list, task]);
    refreshActivities();
    return task;
  };

  const updateTask = async (id, payload) => {
    const task = await taskService.update(id, payload);
    setTasks((list) => list.map((t) => (t.id === id ? task : t)));
    refreshActivities();
    return task;
  };

  const deleteTask = async (id) => {
    await taskService.remove(id);
    setTasks((list) => list.filter((t) => t.id !== id));
    refreshActivities();
  };

  const getUser = useCallback((id) => users.find((u) => u.id === id), [users]);

  const stats = useMemo(() => {
    const now = new Date();
    const total = tasks.length;
    const completed = tasks.filter(isCompleted).length;
    const overdue = tasks.filter((t) => isOverdue(t, now)).length;
    const dueToday = tasks.filter((t) => isDueToday(t, now)).length;

    const byStatus = STATUSES.map((s) => ({ name: s, value: tasks.filter((t) => t.status === s).length }));
    const byPriority = PRIORITIES.map((p) => ({ name: p, value: tasks.filter((t) => t.priority === p).length }));

    // Last 7 days: tasks created vs completed per day.
    const weekly = Array.from({ length: 7 }, (_, i) => {
      const day = startOfDay(subDays(now, 6 - i));
      const next = addDays(day, 1);
      const within = (iso) => iso && new Date(iso) >= day && new Date(iso) < next;
      return {
        day: format(day, 'EEE'),
        created: tasks.filter((t) => within(t.createdAt)).length,
        completed: tasks.filter((t) => within(t.completedAt)).length,
      };
    });

    const members = users.map((u) => {
      const mine = tasks.filter((t) => t.assignedTo === u.id);
      const done = mine.filter(isCompleted).length;
      return {
        id: u.id,
        name: u.name.split(' ')[0],
        fullName: u.name,
        completed: done,
        pending: mine.length - done,
        total: mine.length,
        rate: percent(done, mine.length),
      };
    });

    const upcoming = tasks
      .filter((t) => !isCompleted(t) && new Date(t.dueDate) >= now)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);

    return {
      total,
      completed,
      pending: total - completed,
      overdue,
      dueToday,
      completionRate: percent(completed, total),
      byStatus,
      byPriority,
      weekly,
      members,
      upcoming,
    };
  }, [tasks, users]);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        users,
        activities,
        stats,
        loading,
        error,
        refresh,
        createTask,
        updateTask,
        deleteTask,
        getUser,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export const useTasks = () => {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used inside TaskProvider');
  return ctx;
};
