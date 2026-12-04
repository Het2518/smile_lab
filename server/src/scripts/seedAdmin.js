import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';

export async function ensureSuperAdmin() {
  const existing = await User.findOne({ email: env.ADMIN_SEED_EMAIL });
  const passwordHash = await bcrypt.hash(env.ADMIN_SEED_PASSWORD, 12);

  if (!existing) {
    const created = await User.create({
      name: env.ADMIN_SEED_NAME,
      email: env.ADMIN_SEED_EMAIL,
      passwordHash,
      role: 'super_admin',
      isActive: true,
    });
    console.log(`[SeedAdmin] Created Super Admin account: ${created.email}`);
    return created;
  }

  existing.passwordHash = passwordHash;
  existing.role = 'super_admin';
  existing.isActive = true;
  existing.failedLoginAttempts = 0;
  existing.lockUntil = undefined;
  await existing.save();
  console.log(`[SeedAdmin] Super Admin verified and password synced: ${existing.email}`);
  return existing;
}

if (process.argv[1] && process.argv[1].endsWith('seedAdmin.js')) {
  connectDatabase()
    .then(() => ensureSuperAdmin())
    .then(() => disconnectDatabase())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[SeedAdmin Error]', err);
      process.exit(1);
    });
}
