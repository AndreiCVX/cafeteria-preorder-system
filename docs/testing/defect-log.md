# Defect log: Cafeteria Pre-order System

Final Laboratory 1, CCIT 106.

These seven defects were found by an AI-assisted read of the code or while writing the automated tests, not by running the test cases, so none of them has been reproduced in a browser on the group's MySQL yet. Two were checked in Node against the real libraries (DEF-002, DEF-004) and one against a stubbed database (DEF-001). When the group runs `test-cases.md`, confirm each one, add the screenshot named in the Evidence line, and add any new failure as DEF-007 and up. Severity and priority are a first pass; change them if the group disagrees.

| ID | Title | Severity | Priority | Status | Assigned |
| --- | --- | --- | --- | --- | --- |
| DEF-007 | LICENSE holds an unresolved merge conflict | Minor | P3 | Open | unassigned |
| DEF-006 | Quantity "5abc" is accepted as 5 | Minor | P3 | Open (fix written, retest pending) | unassigned |
| DEF-005 | No CSRF token on any form | Major | P2 | Open (fix written, retest pending) | unassigned |
| DEF-004 | Sales report "To" date defaults to yesterday early in the morning | Minor | P3 | Open | unassigned |
| DEF-003 | Price error says "greater than 0" for a price above 9999 | Minor | P3 | Open | unassigned |
| DEF-002 | Login fails for a Gmail address with dots or a +tag | Major | P2 | Open | unassigned |
| DEF-001 | Deactivated or demoted users keep access until the session expires | Critical | P1 | Open (fix written, retest and commit hash pending) | unassigned |

---

```
ID           DEF-007
Title        LICENSE holds an unresolved merge conflict
Found by     Claude (code review), 2026-12-14      Test case   none
Build        commit 7c475a8
Environment  Read from LICENSE and `git show HEAD:LICENSE`.

STEPS TO REPRODUCE
 1. Open LICENSE

ACTUAL       The copyright line is wrapped in <<<<<<< HEAD, =======, and >>>>>>> markers with two
             different holders: "[Group 12] - [Kiara], [Martina], [Alhea], [Jon Andrei]" and "Andurey".
EXPECTED     One copyright line and no conflict markers.

Severity     Minor (the licence text is intact, but the file looks broken)
Priority     P3 (fix before the final turn-in)
Traces to    README, Licence section
Evidence     docs/evidence/DEF-007.png (not captured yet)
Assigned     unassigned
Status       Open
Retest       not yet
Notes        The team has to decide which holder line is right; this was not changed for you.
```

```
ID           DEF-006
Title        Quantity "5abc" is accepted as 5
Found by     Claude (writing unit tests from the requirement), 2026-12-11    Test case   unit test in tests/validation.test.js
Build        commit 7c475a8 plus Laboratory 1 changes, local dev
Environment  Node 22. Not run in a browser.

STEPS TO REPRODUCE
 1. Log in as C1
 2. In the Console, post to /cart/add with menu_item_id=5 and quantity=5abc
    (the quantity box blocks this in the browser, so it only shows when the request is sent directly)

ACTUAL       The cart gets 5 Iced Tea. The old check used parseInt(), which stops reading at the
             first letter, so "5abc" and "1.9" were accepted.
EXPECTED     "Quantity must be a whole number from 1 to 20." (FR-05)

Severity     Minor (needs a hand-made request; the browser form cannot send it)
Priority     P3
Traces to    FR-05, NFR-03
Evidence     tests/validation.test.js: rejects "5abc" and "1.5"
Assigned     unassigned
Status       Open (fix written, retest pending)
Retest       not yet
Fix          lib/validation.js validateQuantity() accepts digits only, then checks 1 to 20.
```

```
ID           DEF-005
Title        No CSRF token on any form
Found by     Claude (code review), 2026-12-05      Test case   none yet (needs a second site to try)
Build        commit 7c475a8, local dev
Environment  Not run in a browser. Read from views/ and app.js.

STEPS TO REPRODUCE
 1. Log in as A1 (admin) in one tab
 2. In another tab, open a local HTML file that contains a form posting to
    http://localhost:3000/admin/users/<C2 id>/role with a hidden field role=admin,
    and submit it

ACTUAL       Nothing in the app checks where the request came from. Whether the role change
             goes through depends on the browser's cookie rules, not on the app.
EXPECTED     The app rejects a POST that does not carry a token it issued (403).

Severity     Major (forged requests can change roles, cancel orders or delete menu items)
Priority     P2 (fix this sprint; already listed under Known Limitations in the README)
Traces to    FR-10, NFR-02
Evidence     docs/evidence/DEF-005.png (not captured yet)
Assigned     unassigned
Status       Open (fix written, retest pending)
Retest       not yet
Fix          middleware/csrf.js: one random token per session, sent in a hidden _csrf field on all 13
             POST forms, checked on every POST (403 if missing or wrong). The session cookie also
             has sameSite: 'lax'. Covered by TC-36 and the route tests in tests/routes.test.js.
Check done   Stubbed database: login, cart and order POSTs without a token return 403; with the
             token they work; every POST form on /menu and /cart carries the field.
Notes        Before the fix: newer Chrome versions treat a cookie without a SameSite setting as Lax, which blocks
             most cross-site form posts. That is the browser's default, not something the app
             enforces. ```

```
ID           DEF-004
Title        Sales report "To" date defaults to yesterday early in the morning
Found by     Claude (code review), 2026-12-05      Test case   none (needs the clock between 00:00 and 07:59)
Build        commit 7c475a8, local dev
Environment  Node 22 with TZ=Asia/Manila. Not run in a browser.

STEPS TO REPRODUCE
 1. Between 00:00 and 07:59 Philippine time, place an order as C1
 2. Log in as A1 and open /admin/reports with no dates in the address

ACTUAL       "To" is filled with yesterday's date, so the order from step 1 is not counted.
             controllers/reportController.js builds the default with toISOString(), which is UTC.
             Checked at 2026-12-05 01:00 +08:00: local date 2026-12-05, report default 2026-12-04.
EXPECTED     "To" is today's local date.

Severity     Minor (the admin can type the date by hand)
Priority     P3 (fix if time allows)
Traces to    FR-11
Evidence     Node output above; docs/evidence/DEF-004.png (not captured yet)
Assigned     unassigned
Status       Open
Retest       not yet
Notes        Fix: build the date from getFullYear(), getMonth() and getDate() instead of toISOString().
```

```
ID           DEF-003
Title        Price error says "greater than 0" for a price above 9999
Found by     Claude (code review), 2026-12-05      Test case   TC-29
Build        commit 7c475a8, local dev
Environment  Not run in a browser. Read from middleware/validators.js.

STEPS TO REPRODUCE
 1. Log in as S1 and open /staff/menu/new
 2. Name = "Test Item B", Category = "Snacks", Price = 9999.01
 3. Click Save item

ACTUAL       The form is rejected with "Price must be a number greater than 0." The price is
             greater than 0; the real problem is the 9999 maximum, which the message never mentions.
EXPECTED     A message that names the limit, for example "Price must be between 0.01 and 9999."

Severity     Minor (the form is rejected correctly; only the wording misleads)
Priority     P3
Traces to    FR-08, NFR-03, TC-29
Evidence     docs/evidence/DEF-003.png (not captured yet)
Assigned     unassigned
Status       Open
Retest       not yet
```

```
ID           DEF-002
Title        Login fails for a Gmail address with dots or a +tag
Found by     Claude (code review), 2026-12-05      Test case   TC-08
Build        commit 7c475a8, local dev
Environment  Node 22 with the express-validator version in node_modules. Not run in a browser.

STEPS TO REPRODUCE
 1. Open /register
 2. Name = "Gmail Tester", Email = "zz.qa.tester.01@gmail.com", Password = "Test1234!"
 3. Register, then open /login and type the same email and password

ACTUAL       401 "Invalid email or password." Registration runs normalizeEmail(), which stores
             zzqatester01@gmail.com (dots removed). Login only lower-cases what was typed, so it
             looks for zz.qa.tester.01@gmail.com and finds nothing.
             Checked in Node: typed zz.qa.tester.01@gmail.com, stored zzqatester01@gmail.com.
             "zz.qa+lab@gmail.com" is stored as "zz.qa@gmail.com". Addresses on other domains,
             including my.cspc.edu.ph, are only lower-cased, so they are not affected.
EXPECTED     Login works with the address the user registered with.

Severity     Major (a registered user cannot log in and gets no hint why)
Priority     P2 (many students use Gmail)
Traces to    FR-01, FR-02, TC-08
Evidence     docs/evidence/DEF-002.png (not captured yet)
Assigned     unassigned
Status       Open
Retest       not yet
Notes        Fix: add .normalizeEmail() to the email rule in validators.login and drop the manual
             toLowerCase() in authController.login, so both sides use the same rule.
```

```
ID           DEF-001
Title        Deactivated or demoted users keep access until the session expires
Found by     Claude (code review), 2026-12-05      Test case   TC-14, TC-15
Build        commit 7c475a8, local dev (before the fix)
Environment  HTTP behaviour checked with a stubbed database in Node 22. Not run on MySQL yet.

STEPS TO REPRODUCE
 1. Browser 2: log in as C2 and open /menu
 2. Browser 1: log in as A1, open /admin/users, deactivate "Customer Two"
 3. Browser 2: reload /menu
 Variant: log in as S1 on /staff/orders, then have A1 set S1 to customer, then reload.

ACTUAL       /menu still returns 200 and C2 can keep ordering. S1 still gets /staff/orders (200).
             The role and active flag are copied into the session at login and never checked again,
             so the change only applies after the 2-hour session ends or the server restarts.
EXPECTED     Deactivated user: 302 to /login. Demoted user: 403 on staff pages. (FR-10, TC-14, TC-15)

Severity     Critical (access an admin has revoked still works, including customer names in the
             staff queue and every user's email on the admin page)
Priority     P1 (admin user management is a showcase feature, and it does not do its job)
Traces to    FR-10, FR-03, TC-14, TC-15
Evidence     docs/evidence/DEF-001.png (not captured yet)
Assigned     unassigned
Status       Open (fix written, retest and commit hash pending)
Retest       not yet
Fix          New middleware/refreshUser.js, loaded in app.js before the routes. On every request
             it re-reads the user, ends the session if the account is gone or inactive, and
             refreshes role and name otherwise. It adds one small query per page request.
Check done   Stubbed database, same script with and without the fix:
               without: deactivated user /menu 200; demoted staff /staff/orders 200
               with:    deactivated user /menu 302 /login (message shown); demoted staff 403;
                        active customer 200; logged-out visitor 302 /login
To reproduce the failure first: comment out `app.use(refreshUser);` in app.js, run TC-14 and TC-15
(expect Fail), put the line back and run them again (expect Pass (retest)). Commit on branch
fix/DEF-001-revoked-access, open a pull request with DEF-001 in the description, then paste the
commit hash into Status.
```

## Triage of this log

Same rules as the triage exercise: data exposure and security first, wording and cosmetics last, severity and priority recorded separately. Only Critical and P1 defects must be fixed before the showcase.

| Order | ID | Severity | Priority | Why here |
| --- | --- | --- | --- | --- |
| 1 | DEF-001 | Critical | P1 | Revoked access still works. Fix is written; needs retest. |
| 2 | DEF-002 | Major | P2 | Locks real users out; two-line fix. |
| 3 | DEF-005 | Major | P2 | Forged requests. Needed for Laboratory 2 anyway; fix written. |
| 4 | DEF-003 | Minor | P3 | Wrong wording only; one-line fix. |
| 5 | DEF-004 | Minor | P3 | Workaround exists; only early-morning use. |
| 6 | DEF-006 | Minor | P3 | Needs a hand-made request; fix written with its unit test. |

DEF-002 to DEF-004 stay Open, and DEF-005 and DEF-006 have fixes waiting for a retest. If any of them is still open at the showcase, change its Status to Deferred with a reason and copy it into the README under Known issues in Laboratory 16.

## Freeze (Final Laboratory 4)

From the Week 17 freeze until the rematch, only Critical and P1 defects are fixed. At the time of writing the only Critical or P1 defect in this log is DEF-001, and its fix is waiting for a retest on MySQL (TC-14, TC-15 and the route tests). DEF-002 to DEF-007 stay Open and are listed in the README's Known issues. Every finding from the UAT sessions gets the next DEF number here, with severity and priority, and is linked from `docs/round2/uat.md`; if one of them is Critical or P1 it is fixed before the rematch.
