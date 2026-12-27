// Rebuilds the test database from schema.sql and inserts the rows the tests expect.
// Runs once before every `npm test`, so each run starts from the same data.
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

module.exports = async function setup() {
  if (process.env.DB_NAME !== 'cafeteria_preorder_test') {
    throw new Error('Refusing to reset ' + process.env.DB_NAME + '. Tests must use cafeteria_preorder_test.');
  }

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER, password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME, multipleStatements: true
  });

  // schema.sql also creates and selects the development database; leave those two statements out
  const schema = fs.readFileSync(path.join(__dirname, '../../schema.sql'), 'utf8')
    .replace(/CREATE DATABASE[^;]*;/i, '')
    .replace(/^\s*USE\s+[^;]*;/im, '');

  await conn.query('DROP TABLE IF EXISTS order_items, orders, menu_items, users;'); // child tables first
  await conn.query(schema);

  const hash = await bcrypt.hash('test-password', 10);
  await conn.query(
    `INSERT INTO users (id, name, email, password_hash, role) VALUES
      (1, 'Customer One',  'customer1@cafeteria.test', ?, 'customer'),
      (2, 'Customer Two',  'customer2@cafeteria.test', ?, 'customer'),
      (3, 'Staff One',     'staff1@cafeteria.test',    ?, 'staff'),
      (4, 'Admin One',     'admin1@cafeteria.test',    ?, 'admin'),
      (5, 'Customer Five', 'customer5@cafeteria.test', ?, 'customer'),
      (6, 'Staff Two',     'staff2@cafeteria.test',    ?, 'staff')`,
    [hash, hash, hash, hash, hash, hash]);

  await conn.query(
    `INSERT INTO menu_items (id, name, description, category, price, is_available) VALUES
      (101, 'Test Rice Meal', 'Test dish',      'Meals',  75.00, 1),
      (102, 'Test Iced Tea',  'Test drink',     'Drinks', 25.00, 1),
      (103, 'Test Sold Out',  'Not available',  'Snacks', 30.00, 0)`);

  // Order 7 belongs to user 1 (the cross-account tests rely on this). Order 12 belongs to user 2.
  await conn.query(
    `INSERT INTO orders (id, user_id, pickup_time, status, total, notes) VALUES
      (7,  1, '2030-01-15 12:00:00', 'pending',   25.00, 'seed order seven'),
      (12, 2, '2030-01-15 12:30:00', 'preparing', 75.00, 'seed order twelve')`);
  await conn.query(
    `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price) VALUES
      (7, 102, 1, 25.00),
      (12, 101, 1, 75.00)`);

  await conn.end();
};
