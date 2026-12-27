# Architecture

Cafeteria Pre-order System: Node.js, Express, EJS and MySQL.

## How a request travels

```
                 +-----------+
   browser  ---> |  routes/  | --- picks middleware (login, role, validation) ---+
      ^          +-----------+                                                   |
      |                |                                                         v
      |                v                                                  middleware/
      |          +-------------+     +-----------+      +---------+
      |          | controllers | --> |  models/  | ---> |  MySQL  |
      |          +-------------+     +-----------+      +---------+
      |                |                  (SQL with ? placeholders)
      |                v
      |          +-----------+
      +--------- |  views/   |   EJS pages: HTML sent back to the browser
                 +-----------+
```

1. The browser sends a request. `app.js` runs the shared middleware first: session (stored in MySQL), account re-check (`middleware/refreshUser.js`), view helpers and the CSRF check (`middleware/csrf.js`).
2. `routes/` matches the URL and adds the route's own checks: logged in, right role, valid input.
3. The controller does the work and asks `models/` for data. Models are the only files that write SQL.
4. The controller renders a view, or redirects (a successful order uses a 303 redirect).

## What belongs in each folder

`routes/` only maps a URL and method to a controller and lists the middleware it needs; it holds no logic. `controllers/` handles one request at a time: read the input, call models and helpers, choose the page or redirect. `models/` holds every SQL query, always with `?` placeholders, and returns plain rows. `middleware/` holds code that runs before controllers: login and role checks, validation rules, the CSRF check and the account re-check. `lib/` holds pure functions with no Express and no database (quantity, pickup time and order total rules), which is why the unit tests can call them directly. `views/` holds the EJS templates split by audience (auth, customer, staff, admin, partials), and they escape every value with `<%= %>`. `public/` holds the stylesheet and browser script. `config/` holds the one database pool. `scripts/` holds one-off commands: `seed.js` for local demo accounts and `apply-schema.js` for a new database. `tests/` holds the unit tests, the route tests and the script that rebuilds the test database. `docs/` holds everything written for people.

`app.js` builds and exports the app. `server.js` is the only file that opens a port, which lets the tests import the app without starting a server.
