// Route tests: the real Express app, the real test database, a real session and CSRF token.
// Seed data comes from tests/setup/reset-test-db.js (order 7 belongs to user 1, order 12 to user 2).
const request = require('supertest');
const app = require('../app');
const db = require('../config/db');
const { csrfFrom, loginAs } = require('./helpers/session');

afterAll(async () => { await db.end(); }); // close the pool or the run hangs

const C1 = 'customer1@cafeteria.test';
const C2 = 'customer2@cafeteria.test';
const STAFF = 'staff1@cafeteria.test';
const ADMIN = 'admin1@cafeteria.test';

const pad = (n) => String(n).padStart(2, '0');
function tomorrowAt(hour, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(hour)}:${pad(minute)}`;
}
async function addToCart(agent, id, quantity) {
  const _csrf = await csrfFrom(agent, '/menu');
  return agent.post('/cart/add').type('form').send({ _csrf, menu_item_id: id, quantity });
}
async function statusOf(orderId) {
  const [[row]] = await db.query('SELECT status FROM orders WHERE id = ?', [orderId]);
  return row.status;
}

describe('public routes', () => {
  it('GET /health reports ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('the login page carries a CSRF token', async () => {
    const res = await request(app).get('/login');
    expect(res.status).toBe(200);
    expect(res.text).toMatch(/name="_csrf" value="[0-9a-f]{64}"/);
  });
});

describe('anonymous access', () => {
  it('redirects an anonymous user away from /orders', async () => {
    const res = await request(app).get('/orders');
    expect([302, 303]).toContain(res.status);
    expect(res.headers.location).toBe('/login');
  });

  it('refuses a login POST without a CSRF token', async () => {
    const res = await request(app).post('/login').type('form').send({ email: C1, password: 'test-password' });
    expect(res.status).toBe(403);
  });

  it('rejects a wrong password with 401 and keeps the email', async () => {
    const agent = request.agent(app);
    const _csrf = await csrfFrom(agent, '/login');
    const res = await agent.post('/login').type('form').send({ _csrf, email: C1, password: 'wrong-password' });
    expect(res.status).toBe(401);
    expect(res.text).toContain('Invalid email or password.');
    expect(res.text).toContain('value="' + C1 + '"');
  });
});

describe('placing an order as customer 1', () => {
  it('rejects a pickup at 06:59 with 400 and keeps what was typed', async () => {
    const c1 = await loginAs(C1);
    await addToCart(c1, 102, 1);
    const _csrf = await csrfFrom(c1, '/cart');
    const typed = tomorrowAt(6, 59);
    const res = await c1.post('/orders').type('form').send({ _csrf, pickup_time: typed, notes: '' });
    expect(res.status).toBe(400);
    expect(res.text).toContain('The cafeteria is open 7:00–17:00. Choose a pickup time within these hours.');
    expect(res.text).toContain('value="' + typed + '"');
  });

  it('redirects with 303 after a valid order and stores the right total', async () => {
    const c1 = await loginAs(C1);
    await addToCart(c1, 101, 2);
    await addToCart(c1, 102, 1);
    const _csrf = await csrfFrom(c1, '/cart');
    const res = await c1.post('/orders').type('form')
      .send({ _csrf, pickup_time: tomorrowAt(12, 0), notes: 'no onions' });
    expect(res.status).toBe(303);
    expect(res.headers.location).toBe('/orders');
    const [[row]] = await db.query("SELECT total FROM orders WHERE notes = 'no onions' ORDER BY id DESC LIMIT 1");
    expect(Number(row.total)).toBe(175);
  });

  it('refuses a POST without a CSRF token', async () => {
    const c1 = await loginAs(C1);
    const res = await c1.post('/cart/add').type('form').send({ menu_item_id: 102, quantity: 1 });
    expect(res.status).toBe(403);
  });

  it('rejects quantity 21 and does not add it to the cart', async () => {
    const c1 = await loginAs(C1);
    const res = await addToCart(c1, 102, 21);
    expect(res.status).toBe(302);
    const page = await c1.get('/menu');
    expect(page.text).toContain('Quantity must be a whole number from 1 to 20.');
    expect(page.text).not.toContain('items in your order');
  });
});

describe('ownership', () => {
  it('customer 1 sees their own order 7', async () => {
    const c1 = await loginAs(C1);
    const res = await c1.get('/orders');
    expect(res.status).toBe(200);
    expect(res.text).toContain('seed order seven');
  });

  it('customer 2 does not see order 7 in their list', async () => {
    const c2 = await loginAs(C2);
    const res = await c2.get('/orders');
    expect(res.status).toBe(200);
    expect(res.text).not.toContain('seed order seven');
  });

  it('customer 2 cannot cancel order 7, which belongs to customer 1', async () => {
    const c2 = await loginAs(C2);
    const _csrf = await csrfFrom(c2, '/orders');
    const res = await c2.post('/orders/7/cancel').type('form').send({ _csrf });
    expect(res.status).toBe(302);
    const page = await c2.get('/orders');
    expect(page.text).toContain('Only your own pending orders can be cancelled.');
    expect(await statusOf(7)).toBe('pending');
  });
});

describe('roles', () => {
  it('a customer is refused the admin user list with 403', async () => {
    const c1 = await loginAs(C1);
    const res = await c1.get('/admin/users');
    expect(res.status).toBe(403);
    expect(res.text).toContain('You do not have permission to view this page.');
  });

  it('a customer is refused a staff status change with 403 and nothing changes', async () => {
    const c1 = await loginAs(C1);
    const _csrf = await csrfFrom(c1, '/orders');
    const res = await c1.post('/staff/orders/7/status').type('form').send({ _csrf, status: 'preparing' });
    expect(res.status).toBe(403);
    expect(await statusOf(7)).toBe('pending');
  });

  it('staff can open the orders queue', async () => {
    const staff = await loginAs(STAFF);
    const res = await staff.get('/staff/orders');
    expect(res.status).toBe(200);
    expect(res.text).toContain('seed order seven');
  });

  it('staff cannot skip a status: pending to completed is refused', async () => {
    const staff = await loginAs(STAFF);
    const _csrf = await csrfFrom(staff, '/staff/orders');
    await staff.post('/staff/orders/7/status').type('form').send({ _csrf, status: 'completed' });
    const page = await staff.get('/staff/orders');
    expect(page.text).toContain('Cannot change an order from pending to completed.');
    expect(await statusOf(7)).toBe('pending');
  });

  it('an admin can open the sales report', async () => {
    const admin = await loginAs(ADMIN);
    const res = await admin.get('/admin/reports');
    expect(res.status).toBe(200);
  });

  it('a new customer sees the empty state, not a blank list', async () => {
    const c5 = await loginAs('customer5@cafeteria.test');
    const res = await c5.get('/orders');
    expect(res.status).toBe(200);
    expect(res.text).toContain('No orders yet');
  });
});

describe('revoked access takes effect at once (DEF-001)', () => {
  it('a deactivated customer with a live session is sent to /login', async () => {
    const c5 = await loginAs('customer5@cafeteria.test');
    expect((await c5.get('/menu')).status).toBe(200);
    await db.query('UPDATE users SET is_active = 0 WHERE id = 5');
    try {
      const res = await c5.get('/menu');
      expect(res.status).toBe(302);
      expect(res.headers.location).toBe('/login');
    } finally {
      await db.query('UPDATE users SET is_active = 1 WHERE id = 5');
    }
  });

  it('a demoted staff member with a live session gets 403 on staff pages', async () => {
    const staff2 = await loginAs('staff2@cafeteria.test');
    expect((await staff2.get('/staff/orders')).status).toBe(200);
    await db.query("UPDATE users SET role = 'customer' WHERE id = 6");
    try {
      const res = await staff2.get('/staff/orders');
      expect(res.status).toBe(403);
    } finally {
      await db.query("UPDATE users SET role = 'staff' WHERE id = 6");
    }
  });
});
