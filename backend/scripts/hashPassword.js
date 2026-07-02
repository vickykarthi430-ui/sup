// Utility: generate a bcrypt hash for a password so you can store a
// hashed value in Supabase instead of plain text.
//
// Usage (from backend/ after `npm install`):
//   node scripts/hashPassword.js "YourPassword123"
//
// Copy the printed hash into the `password` column for that user, e.g.
//   update public.users set password = '<hash>' where username = 'admin';

import bcrypt from 'bcryptjs';

const password = process.argv[2];

if (!password) {
  console.error('Usage: node scripts/hashPassword.js "YourPassword123"');
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 10);
console.log(hash);
