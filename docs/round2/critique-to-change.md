# Critique-to-change table

Final Laboratory 4, step 1. Status: empty. The Round 1 critique this group received is not in the repository, so no row is filled in yet.

Rules from the handout:
- One row for every item in the Round 1 critique, including the ones the group disagrees with.
- Every row needs an issue link and evidence: a merged pull request plus a passing test or a screenshot.
- An item that was not changed says "Not changed", gives the technical reason, and also appears in the README's Known issues.
- Use the critique's own numbering (C-01, C-02 ...) and keep the wording close to what the other group wrote.

| Critique | Raised in Round 1 | Issue | What changed | Evidence |
| --- | --- | --- | --- | --- |
| C-01 | | # | | PR #; test or screenshot |
| C-02 | | # | | PR #; test or screenshot |
| C-03 | | # | | PR #; test or screenshot |

## Items from our own work that may match a critique item

If the Round 1 critique raised any of these, link the row to the evidence listed here instead of starting again.

| Topic | Where it is handled | Evidence in the repository |
| --- | --- | --- |
| Request forgery (no CSRF token) | DEF-005, `middleware/csrf.js` | `tests/routes.test.js` (POST without a token returns 403); TC-36 |
| Access that outlives a role change or deactivation | DEF-001, `middleware/refreshUser.js` | Route tests "revoked access takes effect at once"; TC-14, TC-15 |
| Another customer's order | `models/orderModel.js`, cancel query checks `user_id` | Route test "customer 2 cannot cancel order 7"; TC-12 |
| Duplicate order on refresh | Successful order answers 303 | Route test "redirects with 303 after a valid order" |
| Sessions lost on restart | `express-mysql-session` (v1.3) | Restart check in `docs/deployment/smoke-test.md` |

These rows are evidence the team already has. They only count once the tests have been run on the group's machine and the pull requests are merged.
