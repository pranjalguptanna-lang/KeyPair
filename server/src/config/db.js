import mongoose from 'mongoose';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Placeholder MongoDB Atlas connection helper.
 * Replace or customize this file with your own manual Atlas setup whenever ready.
 * Future milestones will NOT overwrite this file.
 */
export async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) {
    console.warn(
      '[db] MONGO_URI is not set. Skipping database connection (health endpoint remains available).'
    );
    return null;
  }

  mongoose.set('strictQuery', true);
  const connection = await mongoose.connect(uri);
  console.log(`[db] MongoDB connected: ${connection.connection.host}`);
  return connection;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('[db] MongoDB disconnected');
  }
}

export function getDBStatus() {
  const readyState = mongoose.connection.readyState;
  return {
    readyState,
    state: READY_STATE_LABELS[readyState] ?? 'unknown',
  };
}
