# Self-check notes (for the walkthrough, step 12)

Laboratory 2 step 12 has the author walk the group through one route file and its model. These notes come from running the inspection commands on this repository first, so the group knows what to expect. They are not the inspection report for the counterpart repository.

- Item a (SQL): the `grep -v "?"` command lists every `db.query(` line, because most queries put the SQL on the next line. Reading them by hand, every value goes through a `?` placeholder, including the search text in `models/menuModel.js` and the status filter in `models/orderModel.js`.
- Item b (escaping): the only `<%-` in the views are `include()` calls for partials. Every user value uses `<%=`.
- Item f (secrets): `.env` is ignored and was never committed. The history contains the demo passwords in `scripts/seed.js` and the README (test accounts), and `app.js` falls back to the string `dev-only-secret` when `SESSION_SECRET` is missing. Version 1.3 removed the fallback: without `SESSION_SECRET` the app now refuses to start in production, and in development it makes a random one for that run. The demo passwords in `scripts/seed.js` and the README table are gone from the current files (the seed script now reads `SEED_PASSWORD`), but they remain in older commits. They belonged to local demo accounts only, which the seed script now refuses to create in production.
- Item d (roles): every route goes through `requireRole` or `requireLogin`, and the cancel query checks `user_id`. DEF-001 covered the case where the role changes after login.
- Item i (AI sections): the README says Claude generated the starter code. List which files in your AI log, then check that each has a test.
