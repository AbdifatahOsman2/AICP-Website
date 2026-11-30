import { getAuth } from 'firebase-admin/auth';
import { initFirebaseAdminCli } from './_firebaseCli.mjs';

/**
 * Helper script to create (if optional password is provided) and/or grant
 * `{ admin: true }` custom claims to a Firebase Auth admin user.
 *
 * Usage:
 *   node scripts/set-admin.mjs <user-email> [initial-password]
 */
async function main() {
  const email = process.argv[2]?.trim();
  const password = process.argv[3];

  if (!email) {
    console.error('Usage: node scripts/set-admin.mjs <user-email> [initial-password]');
    process.exit(1);
  }

  initFirebaseAdminCli();

  const auth = getAuth();
  let user;

  try {
    user = await auth.getUserByEmail(email);
    if (password) {
      user = await auth.updateUser(user.uid, { password, emailVerified: true });
      console.log(`Updated password for existing user ${user.email}.`);
    }
  } catch (err) {
    if (err?.code === 'auth/user-not-found') {
      if (!password) {
        console.error(
          `User ${email} does not exist yet in Firebase Auth. Pass a password as the 2nd argument to create it, or create the user in Firebase Console first.`
        );
        process.exit(1);
      }
      user = await auth.createUser({ email, password, emailVerified: true });
      console.log(`Created Firebase Auth user ${user.email} (UID: ${user.uid}).`);
    } else {
      throw err;
    }
  }

  await auth.setCustomUserClaims(user.uid, { ...(user.customClaims || {}), admin: true });
  console.log(`Granted admin claim to ${user.email} (UID: ${user.uid}).`);
}

main().catch(err => {
  console.error('Failed to configure admin user:', err.message || err);
  process.exit(1);
});
