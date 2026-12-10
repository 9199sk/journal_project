import mongoose from 'mongoose';
import { env } from './env.js';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let memoryReplSet = null;

export const connectDatabase = async () => {
  let uri = env.mongodbUri;

  if (!uri) {
    if (env.isProduction) {
      throw new Error('MONGODB_URI must be configured in production.');
    }

    // In local development without MONGODB_URI configured, start a local in-memory
    // replica set so all APIs, PDF publishing, and transactions work immediately.
    const { MongoMemoryReplSet } = await import('mongodb-memory-server');
    memoryReplSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    uri = memoryReplSet.getUri();
    console.info('[db] MONGODB_URI not set — started local development MongoDB instance.');
  }

  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  console.info(`[db] Connected to MongoDB (${connection.connection.host})`);

  if (!env.isTest && !env.isProduction) {
    const { seedDemoRecordsIfEmpty } = await import('../seeds/seedDemoData.js');
    await seedDemoRecordsIfEmpty();
  }

  return connection;
};

export const disconnectDatabase = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryReplSet) {
    await memoryReplSet.stop();
    memoryReplSet = null;
  }
};

export const getDatabaseStatus = () => {
  const readyState = mongoose.connection.readyState;
  return {
    configured: Boolean(env.mongodbUri) || Boolean(memoryReplSet),
    mode: env.mongodbUri ? 'external' : memoryReplSet ? 'dev-memory' : 'none',
    state: READY_STATE_LABELS[readyState] || 'unknown',
    readyState,
  };
};
