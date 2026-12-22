import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';

const app = createApp();
let server;

async function start() {
  try {
    await connectDB(env.MONGO_URI);
  } catch (err) {
    console.error('[db] Initial connection failed:', err.message);
    if (env.isProd) {
      process.exit(1);
    }
    console.warn('[db] Continuing in non-production mode without DB connection.');
  }

  server = app.listen(env.PORT, () => {
    console.log(
      `[server] Listening on http://localhost:${env.PORT} (${env.NODE_ENV}) | allowed origins: ${env.allowedOrigins.join(', ')}`
    );
  });
}

async function shutdown(signal) {
  console.log(`\n[server] Received ${signal}, shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  } else {
    await disconnectDB();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();
