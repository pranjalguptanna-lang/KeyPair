import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/index.js';

const rawEmail = process.argv[2];

if (!rawEmail) {
  console.error('Usage: npm run make-admin -- <user-email@example.com>');
  process.exit(1);
}

const email = rawEmail.trim().toLowerCase();

async function run() {
  await connectDB(env.MONGO_URI);

  const user = await User.findOne({ email });
  if (!user) {
    console.error(`[make-admin] No account found for ${email}. Register on /auth first.`);
    await disconnectDB();
    process.exit(1);
  }

  user.role = 'ADMIN';
  user.isEmailVerified = true;
  user.verifiedBadge = true;
  await user.save();

  console.log(`[make-admin] Promoted ${user.email} (${user.name}) to ADMIN.`);
  await disconnectDB();
}

run().catch(async (err) => {
  console.error('[make-admin] Failed:', err.message);
  await disconnectDB();
  process.exit(1);
});
