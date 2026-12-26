// Creates local demo accounts with bcrypt-hashed passwords.
// Set SEED_PASSWORD in your local .env (never on the live site), then run once after importing schema.sql:  npm run seed
require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('../config/db');

// These are demo accounts with a shared, known password. Never create them on the live site:
// register through the site and promote with SQL instead (see README, Deployment).
if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to seed demo accounts when NODE_ENV=production.');
  process.exit(1);
}

const accounts = [
  { name: 'Admin User', email: 'admin@cafeteria.test', role: 'admin' },
  { name: 'Cafeteria Staff', email: 'staff@cafeteria.test', role: 'staff' },
  { name: 'Test Customer', email: 'customer@cafeteria.test', role: 'customer' }
];

const password = process.env.SEED_PASSWORD;
if (!password || password.length < 8) {
  console.error('Set SEED_PASSWORD (at least 8 characters) in your local .env first.');
  process.exit(1);
}

(async () => {
  try {
    for (const a of accounts) {
      const [rows] = await db.query('SELECT id FROM users WHERE email = ?', [a.email]);
      if (rows.length) { console.log(`Skipped (exists): ${a.email}`); continue; }
      const hash = await bcrypt.hash(password, 12);
      await db.query('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [a.name, a.email, hash, a.role]);
      console.log(`Created ${a.role}: ${a.email}`);
    }
  } catch (err) {
    console.error('Seed failed:', err.message);
  } finally {
    await db.end();
  }
})();