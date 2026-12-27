# Test cases: Cafeteria Pre-order System

Final Laboratory 1, CCIT 106. Status: written, not run yet. Version 1.2 adds TC-36 and a CSRF-aware console helper.

The Actual, Result and Evidence columns are empty on purpose. Fill them in while you run each case on your own machine, and save screenshots in `docs/evidence/` named after the case (for example `TC-12-cross-account.png`).

## Before you run anything

1. Start MySQL in XAMPP, import `schema.sql`, then run `npm run seed` and `npm start`. Check that `.env` has `OPEN_HOUR=7` and `CLOSE_HOUR=17`. Several cases depend on those two numbers.
2. Use two browsers, or one normal window and one private window, so two people can be logged in at once.
3. Run TC-01 first. It creates account C1. Then register C2, S1 and A1 the same way on `/register` (password `Test1234!` for all), and promote S1 and A1 in MySQL. The register page never lets anyone pick a role.

   | Label | Name | Email | Role |
   | --- | --- | --- | --- |
   | C1 | Customer One | customer1@cafeteria.test | customer |
   | C2 | Customer Two | customer2@cafeteria.test | customer |
   | S1 | Staff One | staff1@cafeteria.test | staff |
   | A1 | Admin One | admin1@cafeteria.test | admin |

   ```sql
   UPDATE users SET role = 'staff' WHERE email = 'staff1@cafeteria.test';
   UPDATE users SET role = 'admin' WHERE email = 'admin1@cafeteria.test';
   ```

4. Log in as C1 and place three orders, each with 1 Iced Tea and pickup tomorrow at 12:00. Write down the three order ids. This file calls them O1, O2 and O3.
5. For cases that send a request the page has no button for, open DevTools, go to Console, and paste this helper. Paste it again after every page load. Every POST needs the page's CSRF token, so the helper reads it from the first form on the page (use a page that has a form, such as /menu, /orders, /cart or /login).

   ```js
   const post = (url, body) => fetch(url, { method: 'POST', redirect: 'manual', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body + '&_csrf=' + encodeURIComponent(document.querySelector('input[name=_csrf]').value) });
   ```

6. Ids you will need: Iced Tea is menu item 5 in a fresh database (check with `SELECT id, name FROM menu_items;`). User ids come from `SELECT id, email FROM users;`.
7. Invented data only. No real name, student number or email in any case or screenshot.

## Traceability list

The requirement ids below come from the README feature list and `docs/GITHUB_ISSUES.md`, because the requirements document (CI3) is not in the repository. If your CI3 uses different ids or priorities, change the first three columns and keep the last one.

| Req. | Requirement (short) | Priority | Test cases |
| --- | --- | --- | --- |
| FR-01 | A visitor registers an account; new users are always customers | Must | TC-01, TC-02, TC-03, TC-04, TC-05, TC-08, TC-11 |
| FR-02 | Users log in and out with a session | Must | TC-06, TC-07, TC-08, TC-09 |
| FR-03 | Pages and actions are limited by role (customer, staff, admin) | Must | TC-06, TC-10, TC-11, TC-13, TC-14, TC-15, TC-32 |
| FR-04 | Customer browses and searches the menu | Must | TC-16 |
| FR-05 | Customer builds an order; quantity is 1 to 20 | Must | TC-17, TC-18, TC-24 |
| FR-06 | Customer places a pre-order with a valid pickup time and notes | Must | TC-19, TC-20, TC-21, TC-22, TC-23, TC-24 |
| FR-07 | Customer sees own order history and cancels own pending orders | Must | TC-12, TC-24, TC-25 |
| FR-08 | Staff add, edit, delete and toggle menu items | Must | TC-28, TC-29, TC-30 |
| FR-09 | Staff see the orders queue and move orders through valid statuses | Must | TC-13, TC-26, TC-27 |
| FR-10 | Admin changes roles and activates or deactivates accounts | Must | TC-14, TC-15, TC-31, TC-32 |
| FR-11 | Admin sees a sales summary for a date range | Should | TC-33, TC-34 |
| NFR-01 | Passwords are stored hashed (bcrypt) | Must | TC-02 |
| NFR-02 | Users reach only the records they are authorised for | Must | TC-09, TC-12 |
| NFR-03 | Every form validates input, shows a clear message and keeps what was typed | Must | TC-03, TC-04, TC-07, TC-18, TC-21, TC-22, TC-23, TC-27, TC-28, TC-29, TC-34 |
| NFR-04 | The main order flow works with the keyboard alone | Should | TC-35 |
| NFR-05 | A POST without the session's CSRF token is refused | Should | TC-36 |

NFR-04 and NFR-05 are not in the README. Add it to CI3 if you agree with it, or drop TC-35 and write another accessibility case against a requirement you do have. NFR-05 comes from Laboratory 2, which requires CSRF tokens.

## How to read the tables

- Category: Functional, Boundary, Negative, Security, Accessibility or Usability.
- AI: the entry number from your AI-Assisted Development Log. `AI-__` marks a case written to defend logic that Claude generated; fill in the number from your log. `—` means no generated code is involved.
- Result: Pass, Fail → DEF-nnn, or Pass (retest).
- Five cases are aimed at problems found by reading the code: TC-08 (DEF-002), TC-14 and TC-15 (DEF-001), TC-29 (DEF-003), TC-36 (DEF-005). See `defect-log.md`.
- Several of these cases are also automated in `tests/` (see the README, Testing). The manual run and the automated run should agree.

## A. Accounts and login

| ID | Title | Category | Precondition | Steps | Expected result | Req. | AI | Actual | Result | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-01 | Register with valid data | Functional | Logged out. No account with customer1@cafeteria.test exists. | 1. Open /register<br>2. Full name = "Customer One"<br>3. Email = "customer1@cafeteria.test"<br>4. Password = "Test1234!"<br>5. Confirm password = "Test1234!"<br>6. Submit | Redirect (302) to /login. The page shows "Account created. You can now log in." | FR-01 | — | | | |
| TC-02 | Password is stored hashed and role is customer | Security | TC-01 passed. | 1. In phpMyAdmin run `SELECT role, LEFT(password_hash, 7) AS prefix, CHAR_LENGTH(password_hash) AS len FROM users WHERE email = 'customer1@cafeteria.test';` | One row: role = customer, prefix = $2b$12$, len = 60. The string "Test1234!" appears nowhere in the row. | NFR-01, FR-01 | — | | | |
| TC-03 | Register with an email that already exists | Negative | Logged out. C1 exists. | 1. Open /register<br>2. Full name = "Customer One"<br>3. Email = "customer1@cafeteria.test"<br>4. Password = "Test1234!", confirm = "Test1234!"<br>5. Submit | Status 400. Form shown again with "That email is already registered." Name and email still filled in. `SELECT COUNT(*) FROM users WHERE email = 'customer1@cafeteria.test';` still returns 1. | FR-01, NFR-03 | — | | | |
| TC-04 | Name one character long | Boundary | Logged out. | 1. Open /register<br>2. Full name = "A"<br>3. Email = "short.name@cafeteria.test"<br>4. Password = "Test1234!", confirm = "Test1234!"<br>5. Submit | Status 400. Form shown again with "Name must be 2–100 characters." Name and email still filled in. No row for short.name@cafeteria.test. | FR-01, NFR-03 | — | | | |
| TC-05 | Name with ñ, an apostrophe and surrounding spaces | Functional | Logged out. | 1. Open /register<br>2. Full name = two spaces, then Niño O'Brien, then two spaces (type ñ with Alt+0241 or copy it)<br>3. Email = "nino.obrien@cafeteria.test"<br>4. Password = "Test1234!", confirm = "Test1234!"<br>5. Submit<br>6. Run `SELECT name, CHAR_LENGTH(name) AS len FROM users WHERE email = 'nino.obrien@cafeteria.test';` | One row: name = Niño O'Brien with no leading or trailing space, len = 12. | FR-01 | — | | | |
| TC-06 | Log in as a customer | Functional | Logged out. C1 exists. | 1. Open /login<br>2. Email = "customer1@cafeteria.test"<br>3. Password = "Test1234!"<br>4. Submit | The browser ends on /menu. The top bar shows "Customer One" and the role "customer". | FR-02, FR-03 | — | | | |
| TC-07 | Log in with a wrong password | Negative | Logged out. C1 exists. | 1. Open /login<br>2. Email = "customer1@cafeteria.test"<br>3. Password = "Test1234?"<br>4. Submit | Status 401. Form shown again with "Invalid email or password." The email field is still filled in. | FR-02, NFR-03 | — | | | |
| TC-08 | Log in with the same Gmail address used to register | Functional | Logged out. | 1. Open /register<br>2. Full name = "Gmail Tester"<br>3. Email = "zz.qa.tester.01@gmail.com"<br>4. Password = "Test1234!", confirm = "Test1234!"<br>5. Submit<br>6. Open /login<br>7. Type exactly the same email and password<br>8. Submit | The browser ends on /menu with "Gmail Tester" in the top bar. | FR-01, FR-02 | — | | | |
| TC-09 | Protected page after logout | Security | Logged in as C1. | 1. Click "Log out"<br>2. Type /orders in the address bar and press Enter | Redirect (302) to /login. The page shows "Please log in to continue." No order is visible. | FR-02, NFR-02 | — | | | |

## B. Access control

| ID | Title | Category | Precondition | Steps | Expected result | Req. | AI | Actual | Result | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-10 | Customer types an admin URL | Security | Logged in as C1. | 1. Type /admin/users in the address bar and press Enter | Status 403 (Network tab). The page shows "You do not have permission to view this page." No user list is shown. | FR-03 | AI-__ | | | |
| TC-11 | Register request that tries to choose a role | Security | Logged out, on /register. | 1. Paste the helper from the setup section<br>2. Run `post('/register', 'name=Role+Tester&email=role.tester%40cafeteria.test&password=Test1234!&confirmPassword=Test1234!&role=admin')`<br>3. Run `SELECT role FROM users WHERE email = 'role.tester@cafeteria.test';` | One row with role = customer. | FR-01, FR-03 | AI-__ | | | |
| TC-12 | Customer cancels another customer's order | Security | Logged in as C2 (second browser). O1 belongs to C1 and is pending. | 1. Open /orders<br>2. Paste the helper<br>3. Run `post('/orders/<O1>/cancel').then(() => location.assign('/orders'))`, with the real id for O1<br>4. Run `SELECT status FROM orders WHERE id = <O1>;` | /orders shows "Only your own pending orders can be cancelled." The query returns status = pending. | NFR-02, FR-07 | AI-__ | | | |
| TC-13 | Customer posts a staff-only status change | Security | Logged in as C1. O1 is pending. | 1. Open /menu<br>2. Paste the helper<br>3. Run `post('/staff/orders/<O1>/status', 'status=preparing').then(r => console.log(r.status))`<br>4. Run `SELECT status FROM orders WHERE id = <O1>;` | The console prints 403. The query returns status = pending. | FR-03, FR-09 | AI-__ | | | |
| TC-14 | Deactivated user keeps a live session | Security | C2 is logged in on /menu in browser 2. A1 is logged in in browser 1. | 1. Browser 1: open /admin/users<br>2. Click Deactivate next to "Customer Two" and confirm<br>3. Browser 2: reload /menu | Browser 2 gets a 302 redirect to /login. The login page shows "Your session has ended because this account is no longer active." Afterwards, reactivate C2 for the later cases. | FR-10, FR-03 | AI-__ | | | |
| TC-15 | Demoted staff member keeps staff pages | Security | S1 is logged in on /staff/orders in browser 2. A1 is logged in in browser 1. | 1. Browser 1: open /admin/users<br>2. Set "Staff One" to customer and click Save role<br>3. Browser 2: reload /staff/orders | Browser 2 shows status 403 and "You do not have permission to view this page." Afterwards, set S1 back to staff with the SQL from the setup section. | FR-10, FR-03 | AI-__ | | | |
| TC-36 | POST without a CSRF token | Security | Logged in as C1 on /menu. Cart empty. | 1. Open DevTools Console<br>2. Run `fetch('/cart/add', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'menu_item_id=5&quantity=1' }).then(r => console.log(r.status))`<br>3. Reload /menu | The console prints 403. After the reload there is no cart badge. | NFR-05 | AI-__ | | | |

## C. Menu and ordering

| ID | Title | Category | Precondition | Steps | Expected result | Req. | AI | Actual | Result | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-16 | Search the menu | Functional | Logged in as C1. Fresh sample menu. | 1. Open /menu<br>2. Type "Iced" in the search box<br>3. Click Search | Exactly one dish is listed: Iced Tea, ₱25.00, under "Drinks". | FR-04 | — | | | |
| TC-17 | Quantity at the limit | Boundary | Logged in as C1. Cart empty. | 1. Open /menu<br>2. Set the quantity next to Iced Tea to 20<br>3. Click "Add to order" | /menu shows "Added to your order." The cart badge in the top bar shows 20. | FR-05 | AI-__ | | | |
| TC-18 | Quantity one past the limit | Boundary | Logged in as C1. Cart empty. | 1. Open /menu<br>2. Paste the helper<br>3. Run `post('/cart/add', 'menu_item_id=5&quantity=21').then(() => location.reload())` | /menu shows "Quantity must be a whole number from 1 to 20." There is no cart badge. | FR-05, NFR-03 | AI-__ | | | |
| TC-19 | Pickup one minute before opening | Boundary | Logged in as C1. Cart has 1 Iced Tea. | 1. Open /cart<br>2. Pickup = tomorrow 06:59<br>3. Submit | Status 400. Form shown again with "The cafeteria is open 7:00–17:00. Choose a pickup time within these hours." The cart still has the item. The row count of `orders` is unchanged. | FR-06 | AI-__ | | | |
| TC-20 | Pickup exactly at opening | Boundary | Logged in as C1. Cart has 1 Iced Tea. | 1. Open /cart<br>2. Pickup = tomorrow 07:00<br>3. Submit | Redirect to /orders with "Order #<id> placed! We will have it ready at your pickup time." The new order shows pickup 7:00 am, Tomorrow. | FR-06 | AI-__ | | | |
| TC-21 | Pickup one minute after closing | Boundary | Logged in as C1. Cart has 1 Iced Tea. | 1. Open /cart<br>2. Pickup = tomorrow 17:01<br>3. Submit | Status 400. Form shown again with "The cafeteria is open 7:00–17:00. Choose a pickup time within these hours." No order is created. | FR-06, NFR-03 | AI-__ | | | |
| TC-22 | Pickup five minutes from now | Negative | Logged in as C1. Cart has 1 Iced Tea. Run between 07:00 and 16:00 local time. | 1. Open /cart<br>2. Pickup = today, current time plus 5 minutes<br>3. Submit | Status 400. Form shown again with "Pickup time must be at least 10 minutes from now." and no other error. No order is created. | FR-06, NFR-03 | AI-__ | | | |
| TC-23 | Notes one character over the limit | Boundary | Logged in as C1. Cart has 1 Iced Tea. | 1. Open /cart<br>2. Paste the helper<br>3. Run `post('/orders', new URLSearchParams({ pickup_time: '<tomorrow>T12:00', notes: 'a'.repeat(256) }).toString()).then(r => console.log(r.status))`, with tomorrow's date as YYYY-MM-DD<br>4. Run `SELECT COUNT(*) FROM orders;` before and after | The console prints 400. The count does not change. | FR-06, NFR-03 | AI-__ | | | |
| TC-24 | Order total with two items | Functional | Logged in as C1. Cart empty. | 1. Add 2 Chicken Adobo Rice Meal (₱75.00 each) and 1 Iced Tea (₱25.00)<br>2. Open /cart<br>3. Pickup = tomorrow 12:00<br>4. Notes = "no onions"<br>5. Submit<br>6. Run `SELECT total FROM orders ORDER BY id DESC LIMIT 1;` | /orders shows total ₱175.00 for the new order, and the query returns 175.00. | FR-05, FR-06, FR-07 | AI-__ | | | |
| TC-25 | Customer cancels own pending order | Functional | Logged in as C1. O2 is pending. | 1. Open /orders<br>2. Click "Cancel order" on O2<br>3. Click OK in the confirm box | /orders shows "Order cancelled." O2 shows a "Cancelled" stamp and has no Cancel button. | FR-07 | AI-__ | | | |

## D. Staff: orders and menu items

| ID | Title | Category | Precondition | Steps | Expected result | Req. | AI | Actual | Result | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-26 | Move an order through every status | Functional | Logged in as S1. O3 is pending. | 1. Open /staff/orders<br>2. On O3 click "Start preparing"<br>3. Click "Mark ready"<br>4. Click "Mark picked up" | After each click the page shows, in order: "Order #<O3> is now preparing.", "Order #<O3> is now ready.", "Order #<O3> is now completed." O3 ends up under "Picked up and cancelled". | FR-09 | AI-__ | | | |
| TC-27 | Skip a status | Negative | Logged in as S1. O1 is pending. | 1. Open /staff/orders<br>2. Paste the helper<br>3. Run `post('/staff/orders/<O1>/status', 'status=completed').then(() => location.reload())`<br>4. Run `SELECT status FROM orders WHERE id = <O1>;` | The page shows "Cannot change an order from pending to completed." The query returns status = pending. | FR-09, NFR-03 | AI-__ | | | |
| TC-28 | Menu item price of zero | Boundary | Logged in as S1. | 1. Open /staff/menu/new<br>2. Name = "Test Item A"<br>3. Category = "Snacks"<br>4. Price = 0<br>5. Save item | Status 400. Form shown again with "Price must be a number greater than 0." Name and category still filled in. No row named Test Item A. | FR-08, NFR-03 | — | | | |
| TC-29 | Menu item price above the maximum | Boundary | Logged in as S1. | 1. Open /staff/menu/new<br>2. Name = "Test Item B"<br>3. Category = "Snacks"<br>4. Price = 9999.01<br>5. Save item | Status 400. Form shown again with values kept. The message names the 9999 limit. No row named Test Item B. | FR-08, NFR-03 | — | | | |
| TC-30 | Delete a menu item that was ordered | Functional | Logged in as S1. Iced Tea is in at least one order. | 1. Open /staff/menu<br>2. Click Delete next to Iced Tea<br>3. Click OK in the confirm box | The page shows "This item is part of past orders and cannot be deleted. Mark it as sold out instead." Iced Tea is still in the list. No error page. | FR-08 | — | | | |

## E. Admin

| ID | Title | Category | Precondition | Steps | Expected result | Req. | AI | Actual | Result | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-31 | Admin changes own role | Negative | Logged in as A1. | 1. Open /admin/users<br>2. Paste the helper<br>3. Run `post('/admin/users/<A1 id>/role', 'role=customer').then(() => location.reload())`, with A1's id from the users table<br>4. Run `SELECT role FROM users WHERE email = 'admin1@cafeteria.test';` | The page shows "You cannot change your own role." The query returns role = admin. | FR-10 | AI-__ | | | |
| TC-32 | Role change takes effect at next login | Functional | Logged in as A1 in browser 1. C2 is a customer and active. | 1. Browser 1: open /admin/users<br>2. Set "Customer Two" to staff and click Save role<br>3. Browser 2: log in as customer2@cafeteria.test / Test1234! | Browser 2 ends on /staff/orders. | FR-10, FR-03 | AI-__ | | | |
| TC-33 | Sales report matches the database | Functional | Logged in as A1. At least one order was placed today. | 1. Open /admin/reports<br>2. From = today, To = today<br>3. Click "Show report"<br>4. Run `SELECT COUNT(*) AS n, COALESCE(SUM(total), 0) AS sales FROM orders WHERE status <> 'cancelled' AND DATE(created_at) = CURDATE();` | "Orders placed" equals n and "Total sales" equals sales from the query. | FR-11 | AI-__ | | | |
| TC-34 | Report range with From after To | Negative | Logged in as A1. | 1. Open /admin/reports?from=2026-12-10&to=2026-12-01 | The page shows "From" date must not be after "To" date. Both date fields are reset to the default range (last 30 days). | FR-11, NFR-03 | AI-__ | | | |

## F. Accessibility

| ID | Title | Category | Precondition | Steps | Expected result | Req. | AI | Actual | Result | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-35 | Place an order with the keyboard only | Accessibility | Logged out. C1 exists. Cart empty. Do not touch the mouse or touchpad from step 1. | 1. Open /login<br>2. Use Tab, Shift+Tab, Enter and Space only: log in as C1<br>3. Add 1 Iced Tea to the order<br>4. Open "My order"<br>5. Type tomorrow 12:00 into the pickup field<br>6. Place the order | An order is placed ("Order #<id> placed!") and every control you stopped on showed a visible focus indicator. Write any control without one in the Actual column. | NFR-04 | — | | | |
