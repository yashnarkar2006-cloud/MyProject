// These tests need no database: they cover validation and auth guards that reject before any query runs.
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './helpers.js';

let api;
before(async () => {
  api = await startServer();
});
after(async () => {
  await api.close();
});

describe('health and routing', () => {
  it('GET /api/health returns ok', async () => {
    const r = await api.call('GET', '/health');
    assert.equal(r.status, 200);
    assert.equal(r.data.status, 'ok');
  });
  it('unknown route returns 404 JSON', async () => {
    const r = await api.call('GET', '/nope');
    assert.equal(r.status, 404);
    assert.match(r.data.message, /Route not found/);
  });
});

describe('auth validation', () => {
  it('register rejects bad input with field errors', async () => {
    const r = await api.call('POST', '/auth/register', { body: { name: 'A', email: 'bad', password: 'short' } });
    assert.equal(r.status, 400);
    assert.ok(r.data.errors.name && r.data.errors.email && r.data.errors.password);
  });
  it('register rejects a password without numbers', async () => {
    const r = await api.call('POST', '/auth/register', { body: { name: 'Jane', email: 'j@x.com', password: 'onlyletters' } });
    assert.equal(r.status, 400);
    assert.ok(r.data.errors.password);
  });
  it('login rejects missing fields', async () => {
    const r = await api.call('POST', '/auth/login', { body: {} });
    assert.equal(r.status, 400);
    assert.ok(r.data.errors.email && r.data.errors.password);
  });
  it('forgot-password rejects an invalid email', async () => {
    const r = await api.call('POST', '/auth/forgot-password', { body: { email: 'nope' } });
    assert.equal(r.status, 400);
  });
  it('reset-password rejects a weak password', async () => {
    const r = await api.call('POST', '/auth/reset-password/abc', { body: { password: '123' } });
    assert.equal(r.status, 400);
  });
});

describe('protected routes', () => {
  for (const [method, path] of [
    ['GET', '/tasks'],
    ['POST', '/tasks'],
    ['GET', '/users'],
    ['GET', '/notifications'],
    ['GET', '/activities'],
    ['GET', '/auth/me'],
  ]) {
    it(`${method} ${path} requires a token`, async () => {
      const r = await api.call(method, path);
      assert.equal(r.status, 401);
    });
  }
  it('rejects a garbage token', async () => {
    const r = await api.call('GET', '/tasks', { token: 'not.a.jwt' });
    assert.equal(r.status, 401);
  });
});
