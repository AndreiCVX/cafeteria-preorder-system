# What each laboratory added

| Version | Handout | Added |
| --- | --- | --- |
| 1.1 | Final Laboratory 1: manual testing and defect management | `docs/testing/` (35 test cases, defect log, triage), `docs/evidence/`, the fix for DEF-001 (`middleware/refreshUser.js`) |
| 1.2 | Final Laboratory 2: automated tests and code inspection | `app.js` / `server.js` split, CSRF protection (`middleware/csrf.js`, token on every POST form), `lib/validation.js`, `tests/`, `vitest.config.js`, `.env.test.example`, mutation-check, inspection template, self-check notes, TC-36, DEF-005 and DEF-006 |
| 1.3 | Final Laboratory 3: deployment, documentation, turnover | database-backed sessions, secure cookies behind a proxy, `DB_SSL`, `engines`, `scripts/apply-schema.js`, seed script reads `SEED_PASSWORD`, full README, `docs/architecture.md`, `docs/schema.md`, `docs/deployment/` |
| 1.4 | Final Laboratory 4: Round 2, UAT, critique | `docs/round2/` (critique-to-change, UAT, critique draft, sprint review), updated Known issues, freeze note in the defect log |

Not in the repository on purpose: `.env`, `node_modules`, and the private peer evaluation form.
