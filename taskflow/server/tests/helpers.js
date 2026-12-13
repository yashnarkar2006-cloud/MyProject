import http from 'http';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-that-is-long-enough';
process.env.CLIENT_URL = 'http://localhost:5173';

const { default: createApp } = await import('../app.js');

export async function startServer() {
  const server = http.createServer(createApp());
  await new Promise((r) => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}/api`;

  const call = async (method, path, { token, body } = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    let data = null;
    try {
      data = await res.json();
    } catch {
      /* no body */
    }
    return { status: res.status, data };
  };

  return { call, close: () => new Promise((r) => server.close(r)) };
}

// Returns a connected database (in-memory, or TEST_MONGO_URI) or null if neither is available.
export async function tryConnectDb() {
  try {
    if (process.env.TEST_MONGO_URI) {
      await mongoose.connect(process.env.TEST_MONGO_URI);
      await mongoose.connection.dropDatabase();
      return { stop: async () => { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); } };
    }
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mem = await MongoMemoryServer.create();
    await mongoose.connect(mem.getUri());
    return { stop: async () => { await mongoose.disconnect(); await mem.stop(); } };
  } catch (err) {
    console.warn(`# Database tests skipped: ${err.message.split('\n')[0]}`);
    return null;
  }
}
