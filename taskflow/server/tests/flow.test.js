// End-to-end API flow. Needs a real MongoDB: uses mongodb-memory-server, or set TEST_MONGO_URI.
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, tryConnectDb } from './helpers.js';

const db = await tryConnectDb();
const suite = db ? describe : describe.skip;

suite('task flow (database)', () => {
  let api;
  let admin, member, other; // { token, user }
  let taskId;
  const future = (days) => new Date(Date.now() + days * 86400000).toISOString();

  const register = async (name, email) => {
    const r = await api.call('POST', '/auth/register', { body: { name, email, password: 'Passw0rd123' } });
    assert.equal(r.status, 201, JSON.stringify(r.data));
    return r.data;
  };

  before(async () => {
    api = await startServer();
    admin = await register('Admin One', 'admin@test.dev');
    member = await register('Member Two', 'member@test.dev');
    other = await register('Other Three', 'other@test.dev');
  });
  after(async () => {
    await api.close();
    await db.stop();
  });

  it('first user is admin, later users are members, passwords never returned', () => {
    assert.equal(admin.user.role, 'admin');
    assert.equal(member.user.role, 'member');
    assert.equal(admin.user.password, undefined);
  });

  it('rejects duplicate email', async () => {
    const r = await api.call('POST', '/auth/register', { body: { name: 'Dup', email: 'ADMIN@test.dev', password: 'Passw0rd123' } });
    assert.equal(r.status, 409);
  });

  it('logs in with correct password and rejects a wrong one', async () => {
    const ok = await api.call('POST', '/auth/login', { body: { email: 'member@test.dev', password: 'Passw0rd123' } });
    assert.equal(ok.status, 200);
    assert.ok(ok.data.token);
    const bad = await api.call('POST', '/auth/login', { body: { email: 'member@test.dev', password: 'wrongpass1' } });
    assert.equal(bad.status, 401);
  });

  it('GET /auth/me returns the current user', async () => {
    const r = await api.call('GET', '/auth/me', { token: member.token });
    assert.equal(r.data.user.email, 'member@test.dev');
  });

  it('admin creates and assigns a task; assignee is notified', async () => {
    const r = await api.call('POST', '/tasks', {
      token: admin.token,
      body: { title: 'Write docs', priority: 'High', dueDate: future(2), assignedTo: member.user.id, category: 'Docs' },
    });
    assert.equal(r.status, 201, JSON.stringify(r.data));
    assert.equal(r.data.task.assignedTo, member.user.id);
    assert.equal(r.data.task.assignedBy, admin.user.id);
    taskId = r.data.task.id;

    const n = await api.call('GET', '/notifications', { token: member.token });
    assert.equal(n.data.unreadCount, 1);
    assert.equal(n.data.notifications[0].type, 'assigned');
  });

  it('a member cannot assign tasks to someone else', async () => {
    const r = await api.call('POST', '/tasks', {
      token: member.token,
      body: { title: 'Sneaky', dueDate: future(1), assignedTo: other.user.id },
    });
    assert.equal(r.status, 403);
  });

  it('a member can create a task for themselves', async () => {
    const r = await api.call('POST', '/tasks', { token: member.token, body: { title: 'My own', dueDate: future(1) } });
    assert.equal(r.status, 201);
    assert.equal(r.data.task.assignedTo, member.user.id);
  });

  it('validates task input (bad dates, enums, title)', async () => {
    const r = await api.call('POST', '/tasks', {
      token: admin.token,
      body: { title: ' ', priority: 'Huge', dueDate: 'nope' },
    });
    assert.equal(r.status, 400);
    assert.ok(r.data.errors.title && r.data.errors.priority && r.data.errors.dueDate);

    const r2 = await api.call('POST', '/tasks', {
      token: admin.token,
      body: { title: 'Backwards', startDate: future(5), dueDate: future(1) },
    });
    assert.equal(r2.status, 400);
    assert.ok(r2.data.errors.dueDate);
  });

  it('assignee can change status but not other fields', async () => {
    const bad = await api.call('PATCH', `/tasks/${taskId}`, { token: member.token, body: { title: 'Hacked' } });
    assert.equal(bad.status, 403);
    const ok = await api.call('PATCH', `/tasks/${taskId}`, { token: member.token, body: { status: 'In Progress' } });
    assert.equal(ok.status, 200);
    assert.equal(ok.data.task.status, 'In Progress');
  });

  it('an unrelated member cannot edit or delete the task', async () => {
    const e = await api.call('PATCH', `/tasks/${taskId}`, { token: other.token, body: { status: 'Completed' } });
    assert.equal(e.status, 403);
    const d = await api.call('DELETE', `/tasks/${taskId}`, { token: other.token });
    assert.equal(d.status, 403);
  });

  it('status change notifies the creator; completion sets completedAt and a completed notification', async () => {
    const done = await api.call('PATCH', `/tasks/${taskId}`, { token: member.token, body: { status: 'Completed' } });
    assert.equal(done.status, 200);
    assert.ok(done.data.task.completedAt);

    const n = await api.call('GET', '/notifications', { token: admin.token });
    const types = n.data.notifications.map((x) => x.type);
    assert.ok(types.includes('status'));
    assert.ok(types.includes('completed'));
  });

  it('lists and filters tasks', async () => {
    const all = await api.call('GET', '/tasks', { token: admin.token });
    assert.equal(all.data.tasks.length, 2);
    const mine = await api.call('GET', `/tasks?assignedTo=${member.user.id}&status=Completed`, { token: admin.token });
    assert.equal(mine.data.tasks.length, 1);
    const search = await api.call('GET', '/tasks?search=docs', { token: admin.token });
    assert.equal(search.data.tasks.length, 1);
  });

  it('admin can reassign and the new assignee is notified', async () => {
    const r = await api.call('PATCH', `/tasks/${taskId}`, { token: admin.token, body: { assignedTo: other.user.id, status: 'To Do' } });
    assert.equal(r.status, 200);
    assert.equal(r.data.task.assignedTo, other.user.id);
    assert.equal(r.data.task.completedAt, null);
    const n = await api.call('GET', '/notifications', { token: other.token });
    assert.equal(n.data.notifications.length, 1);
    assert.equal(n.data.notifications[0].type, 'assigned');
  });

  it('notifications: mark read, mark all, delete, clear', async () => {
    const list = await api.call('GET', '/notifications', { token: admin.token });
    const first = list.data.notifications[0];
    const one = await api.call('PATCH', `/notifications/${first.id}/read`, { token: admin.token });
    assert.equal(one.data.notification.isRead, true);
    await api.call('PATCH', '/notifications/read-all', { token: admin.token });
    const after = await api.call('GET', '/notifications', { token: admin.token });
    assert.equal(after.data.unreadCount, 0);

    // another user cannot touch it
    const foreign = await api.call('PATCH', `/notifications/${first.id}/read`, { token: member.token });
    assert.equal(foreign.status, 404);

    const del = await api.call('DELETE', `/notifications/${first.id}`, { token: admin.token });
    assert.equal(del.status, 200);
    await api.call('DELETE', '/notifications', { token: admin.token });
    const empty = await api.call('GET', '/notifications', { token: admin.token });
    assert.equal(empty.data.notifications.length, 0);
  });

  it('activity feed records events', async () => {
    const r = await api.call('GET', '/activities?limit=5', { token: admin.token });
    assert.ok(r.data.activities.length > 0);
    assert.ok(r.data.activities[0].taskTitle);
  });

  it('user admin: only admins can change roles or delete; open tasks block deletion', async () => {
    const forbidden = await api.call('PATCH', `/users/${other.user.id}/role`, { token: member.token, body: { role: 'admin' } });
    assert.equal(forbidden.status, 403);

    const promote = await api.call('PATCH', `/users/${member.user.id}/role`, { token: admin.token, body: { role: 'manager' } });
    assert.equal(promote.data.user.role, 'manager');

    const blocked = await api.call('DELETE', `/users/${other.user.id}`, { token: admin.token });
    assert.equal(blocked.status, 409); // still has the reassigned open task

    const self = await api.call('DELETE', `/users/${admin.user.id}`, { token: admin.token });
    assert.equal(self.status, 400);
  });

  it('creator can delete their task', async () => {
    const r = await api.call('DELETE', `/tasks/${taskId}`, { token: admin.token });
    assert.equal(r.status, 200);
    const gone = await api.call('GET', `/tasks/${taskId}`, { token: admin.token });
    assert.equal(gone.status, 404);
  });
});
