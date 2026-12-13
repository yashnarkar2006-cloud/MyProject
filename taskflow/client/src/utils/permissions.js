// Mirrors the server's rules so the UI only offers actions the API will accept.
// The server remains the source of truth and re-checks every request.

export const canManage = (user) => user?.role === 'admin' || user?.role === 'manager';

const sameId = (a, b) => a && b && String(a) === String(b);

// Edit every field (and reassign): admins, managers, and whoever assigned the task.
export const canEditTask = (user, task) => !!user && (canManage(user) || sameId(task.assignedBy, user.id));

// Change status: anyone who can edit, plus the assignee.
export const canChangeStatus = (user, task) => canEditTask(user, task) || sameId(task.assignedTo, user?.id);

// Delete: admins and the task creator.
export const canDeleteTask = (user, task) => !!user && (user.role === 'admin' || sameId(task.assignedBy, user.id));
