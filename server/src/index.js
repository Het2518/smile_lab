import fs from 'fs/promises';
import path from 'path';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env, UPLOADS_ROOT } from './config/env.js';

async function ensureUploadDirectories() {
  await Promise.all([
    fs.mkdir(path.join(UPLOADS_ROOT, 'images'), { recursive: true }),
    fs.mkdir(path.join(UPLOADS_ROOT, 'pdfs'), { recursive: true }),
    fs.mkdir(path.join(UPLOADS_ROOT, 'private_cvs'), { recursive: true }),
    fs.mkdir(path.join(UPLOADS_ROOT, 'seed'), { recursive: true }),
  ]);
}

async function startServer() {
  try {
    await ensureUploadDirectories();
    await connectDatabase(env.MONGODB_URI);

    const app = createApp();
    const server = app.listen(env.PORT, () => {
      console.log('');
      console.log('=====================================================');
      console.log('  SMILE Lab Backend API — Ready');
      console.log(`  API Base:     http://localhost:${env.PORT}/api`);
      console.log(`  Health Check: http://localhost:${env.PORT}/api/health`);
      console.log(`  Frontend URL: ${env.CLIENT_URL}`);
      console.log(`  Environment:  ${env.NODE_ENV}`);
      console.log('=====================================================');
      console.log('');
    });

    const shutdown = async (signal) => {
      console.log(`\n[Server] Received ${signal}. Closing server gracefully...`);
      server.close(async () => {
        await disconnectDatabase();
        console.log('[Server] HTTP server and MongoDB connection closed.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[Startup Error] Failed to start SMILE Lab backend:', err.message);
    console.error('Please verify your MONGODB_URI in server/.env and ensure network/Atlas access is enabled.');
    process.exit(1);
  }
}

startServer();
