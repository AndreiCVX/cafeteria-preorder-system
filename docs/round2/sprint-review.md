# Sprint review and rehearsal notes

Final Laboratory 4, steps 8 and 12. 15 minutes for the group, then questions.

## Agenda

| Minutes | Cover | Notes to fill in |
| --- | --- | --- |
| 3 | What was planned for Weeks 11 to 17, and what was delivered | Planned: ____________________ . Delivered (from the repository): manual test cases and defect log, automated unit and route tests, CSRF protection, database-backed sessions, deployment documents. |
| 3 | What was not delivered, and why | ____________________ (check: live deployment, UAT sessions, signed clean-clone test) |
| 4 | The critique-to-change table, row by row | `docs/round2/critique-to-change.md` |
| 2 | UAT results: completion rate, the worst finding, what you changed | `docs/round2/uat.md` summary |
| 2 | Known issues and the risk you most worry about for the rematch | Draft risks, confirm or replace: the automated tests have not yet been run on the group's MySQL; the live site depends on the free host staying up; DEF-002 (Gmail addresses with dots cannot log in) is frozen as a Known issue. |
| 1 | One fix shown live on the deployed URL | Suggested: DEF-001. Deactivate a test account in one browser; its open session in another browser is sent to the login page at the next click. |

## Code freeze

From now until the rematch, fix Critical and P1 items only. Run `npm test` after every merge; `main` must stay green. Everything else goes into the README's Known issues with the reason.

## Rehearsal checklist (on the real URL, on the venue's network)

- [ ] Deployed system open and logged in on a second tab
- [ ] Repository open
- [ ] Test suite ready: `npm test` (test database created, `.env.test` in place)
- [ ] Critique-to-change table open
- [ ] AI-Assisted Development Log open, up to date with this work
- [ ] `/health` returns 200 on the venue's network; first load after idle time measured
- [ ] Local fallback ready: `npm install`, copy `.env.example` to `.env`, MySQL running, `npm run schema`, `npm start`, then open `http://localhost:3000`. Local demo accounts: set `SEED_PASSWORD` in `.env`, then `npm run seed`.
- [ ] Fallback screenshots or a short screen recording of the main task, in case the network fails
