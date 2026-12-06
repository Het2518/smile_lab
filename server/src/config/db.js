import mongoose from 'mongoose';
import { env } from './env.js';

const stateNames = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getDbState() {
  return stateNames[mongoose.connection.readyState] ?? 'disconnected';
}

export async function connectDatabase(uri = env.MONGODB_URI) {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    if (env.NODE_ENV !== 'test') {
      console.log(`[DB] Connected to MongoDB (${mongoose.connection.name})`);
    }
  });

  mongoose.connection.on('error', (err) => {
    console.error('[DB] MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    if (env.NODE_ENV !== 'test') {
      console.warn('[DB] MongoDB disconnected');
    }
  });

  const opts = {
    maxPoolSize: 20,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 15000,
    socketTimeoutMS: 45000,
  };

  try {
    await mongoose.connect(uri, opts);
  } catch (err) {
    if (env.NODE_ENV === 'development' && env.MONGODB_FALLBACK_URI && uri === env.MONGODB_URI) {
      console.warn('');
      console.warn('[DB WARNING] Primary MONGODB_URI (Atlas) failed to connect:', err.message);
      console.warn(
        '[DB WARNING] If using MongoDB Atlas, ensure your current IP is added in Atlas -> Network Access -> IP Access List.',
      );
      console.warn(`[DB WARNING] Falling back to local MongoDB: ${env.MONGODB_FALLBACK_URI}`);
      console.warn('');
      await mongoose.connect(env.MONGODB_FALLBACK_URI, opts);
      return;
    }
    throw err;
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
