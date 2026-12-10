import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { ROLES } from '../constants/roles.js';
import { User } from '../models/User.js';

const seedSuperAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'Journal Administrator';

  if (!email || !password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before running seed:admin.');
  }

  await connectDatabase();

  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await User.findOne({ email: email.toLowerCase() });

  if (existing) {
    existing.name = name;
    existing.passwordHash = passwordHash;
    existing.role = ROLES.SUPER_ADMIN;
    existing.isActive = true;
    existing.emailVerified = true;
    await existing.save();
    console.info(`[seed] Updated existing Super Admin account: ${existing.email}`);
  } else {
    await User.create({
      name,
      email,
      passwordHash,
      role: ROLES.SUPER_ADMIN,
      isActive: true,
      emailVerified: true,
    });
    console.info(`[seed] Created Super Admin account: ${email.toLowerCase()}`);
  }

  await disconnectDatabase();
};

seedSuperAdmin().catch(async (err) => {
  console.error('[seed] Failed:', err.message);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
