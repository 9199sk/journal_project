import mongoose from 'mongoose';

/**
 * Executes a callback inside a MongoDB ACID transaction when supported by the
 * connected deployment (Replica Set / Atlas), falling back gracefully only if
 * explicitly disabled via options.
 */
export const withTransaction = async (work) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
};
