# Cafeteria Pre-order System

Midterm Project – Campus System, Round 1 (Node.js + Express)

## What it does and who uses it
The Cafeteria Pre-order System lets students and staff browse the campus cafeteria menu, place food orders ahead of time, and pick them up at a chosen time. Cafeteria staff manage the menu and process the order queue, and an administrator manages user accounts and views sales summaries. It reduces long queues during breaks and gives the cafeteria advance knowledge of demand.

| Role | What they do |
|---|---|
| Customer | Browse and search the menu, build an order, choose a pickup time, view order history, cancel pending orders |
| Staff | Add, edit, delete and toggle menu items; work the orders queue (pending → preparing → ready → completed) |
| Admin | Change roles, activate or deactivate accounts, read the sales summary |

New users who register are always **Customer**. Only an admin can change roles. Task-by-task instructions are in [`docs/deployment/user-guide.md`](docs/deployment/user-guide.md).

## Live URL
https://REPLACE-WITH-LIVE-URL (HTTPS, managed MySQL). Demo credentials are not written here; they are in the brief handed to the panel.

## Team
| Member | Primary responsibility |
|---|---|
| [Jon Andrei] | Backend / routes / business logic |
| [Alhea and Kiara] | Frontend / pages / forms / UI |
| [Martina] | Database / authentication / testing |

## Technology
Node.js 20 or newer, Express 4, EJS, MySQL, mysql2, express-session with express-mysql-session, bcrypt, express-validator, dotenv, Bootstrap 5, Vitest and Supertest (tests), Git/GitHub.

## Setup from a clean clone
1. Install [Node.js](https://nodejs.org) 20 or newer, [Git](https://git-scm.com) and MySQL (XAMPP works; start only MySQL).
2. Clone and install:
   ```bash
   git clone <repository-url>
   cd cafeteria-preorder
   npm install
   ```
3. Create the local database user and database, or use XAMPP's `root` with an empty password. In phpMyAdmin (`http://localhost/phpmyadmin`) create a database named `cafeteria_preorder` with collation `utf8mb4_unicode_ci`.
4. Copy the environment file and edit it:
   ```bash
   cp .env.example .env      # on Windows: copy .env.example .env
   ```
   Fill in `DB_USER`, `DB_PASSWORD`, and a `SESSION_SECRET` made with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
   To create local demo accounts, also set `SEED_PASSWORD` (8 characters or more).
5. Create the tables and sample menu:
   ```bash
   npm run schema
   ```
6. Optional, local only: create demo accounts (admin, staff and customer, all with `SEED_PASSWORD`):
   ```bash
   npm run seed
   ```
7. Start the server and open `http://localhost:3000`:
   ```bash
   npm start          # or: npm run dev   (restarts on file changes)
   ```

## Environment variables
| Variable | Meaning | Local example |
|---|---|---|
| `NODE_ENV` | `development` locally, `production` on the host, `test` for tests | `development` |
| `PORT` | Port the server listens on. The host sets it; 3000 is only the laptop fallback | `3000` |
| `DB_HOST`, `DB_PORT` | MySQL host and port | `localhost`, `3306` |
| `DB_USER`, `DB_PASSWORD` | MySQL credentials. Never commit real values | `root`, empty |
| `DB_NAME` | Database name | `cafeteria_preorder` |
| `DB_SSL` | `true` if the database requires TLS | `false` |
| `SESSION_SECRET` | Signs session cookies. Required in production; the app refuses to start without it | 96 random characters |
| `SEED_PASSWORD` | Password for the local demo accounts. Local only; never set it on the host | blank |
| `OPEN_HOUR`, `CLOSE_HOUR` | Pickup hours, 24h clock | `7`, `17` |

`.env` is ignored by git and must never be committed. `.env.example` lists every variable with the secrets left blank.

## Database
Four tables: `users`, `menu_items`, `orders`, `order_items`, plus a `sessions` table that the session store creates by itself. `npm run schema` applies `schema.sql` to the database named in `DB_NAME`; it is safe to run twice. Column-by-column notes are in [`docs/schema.md`](docs/schema.md). The architecture is described in [`docs/architecture.md`](docs/architecture.md).

## Routes
| Method and path | Who | What it does |
|---|---|---|
| GET `/health` | anyone | Returns `{"status":"ok"}` |
| GET `/`, `/login`, `/register` | anyone | Home, login and sign-up pages |
| POST `/login`, `/register`, `/logout` | anyone / logged in | Log in, create an account, log out |
| GET `/dashboard` | logged in | Sends each role to its main page |
| GET `/menu` | any role | Browse and search the menu |
| POST `/cart/add`, `/cart/remove` | customer | Change the cart |
| GET `/cart` | customer | Review the order and choose a pickup time |
| POST `/orders` | customer | Place the order |
| GET `/orders` | customer | Own order history |
| POST `/orders/:id/cancel` | customer | Cancel own pending order |
| GET `/staff/orders` | staff, admin | Orders queue |
| POST `/staff/orders/:id/status` | staff, admin | Move an order to the next status |
| GET `/staff/menu`, `/staff/menu/new`, `/staff/menu/:id/edit` | staff, admin | Manage menu items |
| POST `/staff/menu`, `/staff/menu/:id`, `/staff/menu/:id/toggle`, `/staff/menu/:id/delete` | staff, admin | Create, update, toggle, delete |
| GET `/admin/users` | admin | List users |
| POST `/admin/users/:id/role`, `/admin/users/:id/toggle` | admin | Change role, activate or deactivate |
| GET `/admin/reports` | admin | Sales summary |

Every POST needs the session's CSRF token (a hidden `_csrf` field); without it the app answers 403.

## Testing
**Manual tests.** Test cases, the defect log and the triage exercise are in `docs/testing/`. Evidence goes in `docs/evidence/`.

**Round 2 records.** The critique-to-change table, UAT record, critique draft and sprint review notes are in `docs/round2/`.

**Automated tests.** `npm test` runs the unit tests (`tests/validation.test.js`) and the route tests (`tests/routes.test.js`) with Vitest and Supertest against a separate database, `cafeteria_preorder_test`. The development database is never touched.

One-time setup:
1. Create the test database: `CREATE DATABASE cafeteria_preorder_test CHARACTER SET utf8mb4;`
2. Copy `.env.test.example` to `.env.test` and fill in `DB_USER` and `DB_PASSWORD`.
3. Install the test packages: `npm install --save-dev vitest supertest`.
4. Run `npm test`. It rebuilds the test database first, so it can be run again and again.

Tests keep the default memory session store (`NODE_ENV=test`), so they need no extra table. Do not switch CSRF off to make a test pass.

## Deployment
Host: ____________________ (record the host check and every release in [`docs/deployment/deployment-record.md`](docs/deployment/deployment-record.md)).

- **Build command:** `npm ci`  **Start command:** `npm start`
- **Settings on the host:** every variable in the table above, with real values, `NODE_ENV=production`, a generated `SESSION_SECRET`, and `DB_SSL=true` if the database requires TLS. Do not set `SEED_PASSWORD`.
- **Before the first deployment:** run `npm install` on your own machine so `package-lock.json` includes `express-mysql-session` (and the test packages), and commit that file. `npm ci` on the host fails if the lock file is out of date.
- **First deployment:** create the managed MySQL database, put its details in the host settings, then apply the schema once with `npm run schema` (run it with the production variables set). Register one account for each privileged role through the site, then promote them in the production database: `UPDATE users SET role = 'admin' WHERE email = '<their email>';`
- **Applying a schema change:** write the change as a SQL file, run it once against the production database, and note it under "Schema" in the deployment record before deploying the code that needs it.
- **Reading logs:** open the host's log view for the app. Open it before opening the URL after every deploy.
- **Rolling back:** use the host's "redeploy previous release" option (or redeploy the previous commit), then run the smoke test in [`docs/deployment/smoke-test.md`](docs/deployment/smoke-test.md). The database is not rolled back automatically.
- **When it fails:** see [`docs/deployment/turnover.md`](docs/deployment/turnover.md).

## Known issues
The code is frozen for the rematch: only Critical and P1 defects are fixed. Everything else is listed here with the reason. The full list, with steps, is in `docs/testing/defect-log.md`.

- **Gmail addresses with dots or a +tag cannot log in after registering** (DEF-002). Registration stores the address in a simplified form but login looks for exactly what was typed. Not fixed yet: it does not block a main task for the accounts used in testing. Workaround: type the address without dots or the +tag.
- **The price error does not mention the 9999 maximum** (DEF-003). The form is rejected correctly; only the message is misleading.
- **The sales report's default "To" date is yesterday between 00:00 and 07:59 Philippine time** (DEF-004). Choose the date by hand.
- **Quantity and CSRF fixes (DEF-005, DEF-006) are written but not yet retested on the group's MySQL.**
- **`LICENSE` contains an unresolved merge conflict** (DEF-007). The team has to choose the copyright line.
- Payment is made at pickup; there is no online payment.
- No email notifications or password reset.
- Single cafeteria only.
- Bootstrap and fonts load from a CDN, so pages need an internet connection for styling.

## AI use disclosure
This project used **Claude (Anthropic)** as an AI assistant for [describe exactly what: for example, starter code for routes, controllers and views; the schema suggestion; the test cases, defect log, automated tests, CSRF protection, session store changes and these documents]. The team reviewed, tested and changed the generated code, and every member can explain how it works. [Edit this section to match what your team actually used, including any other tool such as GitHub Copilot or ChatGPT, and keep the AI-Assisted Development Log in step.]

## Licence
MIT; see [LICENSE](LICENSE). The file's copyright line currently holds two conflicting versions left over from a git merge. Choose the correct line and delete the `<<<<<<<`, `=======` and `>>>>>>>` markers before submitting.
