import 'dotenv/config';
import http from 'http';
import createApp from './app.js';
import connectDB from './config/db.js';

const required = ['MONGO_URI', 'JWT_SECRET'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}\nCopy server/.env.example to server/.env and fill it in.`);
  process.exit(1);
}
if (process.env.JWT_SECRET.length < 16) {
  console.error('JWT_SECRET is too short. Use a long random string (see .env.example).');
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

try {
  await connectDB();
} catch (err) {
  console.error(`Could not connect to MongoDB: ${err.message}`);
  console.error('Check MONGO_URI, your Atlas IP access list, and your username/password.');
  process.exit(1);
}

const server = http.createServer(createApp());
server.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));

process.on('unhandledRejection', (err) => console.error('Unhandled rejection:', err));
