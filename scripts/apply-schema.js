// Applies schema.sql to the database named in the environment (DB_NAME), e.g. the managed MySQL on the host.
// schema.sql also creates and selects a local database; those two statements are left out here.
// Safe to run twice: every table uses CREATE TABLE IF NOT EXISTS. The sample menu rows are
// inserted only when menu_items is empty.
//
//   npm run schema
require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER, password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME, multipleStatements: true,
    ssl: process.env.DB_SSL === 'true' ? {} : undefined
  });
  try {
    const schema = fs.readFileSync(path.join(__dirname, '../schema.sql'), 'utf8')
      .replace(/CREATE DATABASE[^;]*;/i, '')
      .replace(/^\s*USE\s+[^;]*;/im, '');
    const [head, ...rest] = schema.split(/(?=INSERT INTO menu_items)/);
    await conn.query(head);
    const [[{ n }]] = await conn.query('SELECT COUNT(*) AS n FROM menu_items');
    if (rest.length && n === 0) await conn.query(rest.join(''));
    console.log(`Schema applied to ${process.env.DB_NAME}.`);
  } finally {
    await conn.end();
  }
})().catch((err) => { console.error('Schema failed:', err.message); process.exit(1); });
