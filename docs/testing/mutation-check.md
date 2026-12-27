# Mutation check

Final Laboratory 2, step 11. Status: planned, not run yet.

For each row: make the change, run `npm test`, write down the test that failed, take a screenshot of the red output, then undo the change with `git restore <file>`. Never commit a mutation. If nothing fails, that behaviour is untested: write the missing test and repeat.

The last column is my prediction from reading the tests. Replace it with what you actually see.

| # | Where | Deliberate break | Test that should fail (prediction) | Test that did fail | Screenshot |
| --- | --- | --- | --- | --- | --- |
| M1 | `lib/validation.js`, `validatePickup` | Change `hour < openHour` to `hour < openHour - 1` | `tests/validation.test.js`: pickup at 06:59 -> valid: false. Also `tests/routes.test.js`: rejects a pickup at 06:59 with 400 | | |
| M2 | `models/orderModel.js`, `cancelOwnPending` | Change `WHERE id = ? AND user_id = ? AND status = 'pending'` to `WHERE id = ? OR user_id = ? AND status = 'pending'` | `tests/routes.test.js`: customer 2 cannot cancel order 7, which belongs to customer 1 | | |
| M3 | `routes/adminRoutes.js` | Replace `router.use(requireRole('admin'))` with `router.use((req, res, next) => next())` | `tests/routes.test.js`: a customer is refused the admin user list with 403 | | |

Notes for each run:

- M1: restore with `git restore lib/validation.js`.
- M2: restore with `git restore models/orderModel.js`. The test should fail because order 7 ends up cancelled.
- M3: restore with `git restore routes/adminRoutes.js`.
