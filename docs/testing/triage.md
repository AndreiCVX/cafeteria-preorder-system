# Triage exercise: Campus Document Request System

Final Laboratory 1, CCIT 106, step 9. The fifteen defects come from the lab handout. The group has 16 hours of fixing time before the Round 2 showcase. The estimates add up to 27.75 hours, so at least 11.75 hours have to wait.

## Ordered fix list

Severity and priority are recorded separately. Within a priority, data exposure and security come before accessibility, and accessibility before cosmetics.

| Order | ID | Defect | Severity | Priority | Est. (h) | Running total (h) | Why it sits here |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | H-01 | Student opens another student's request by changing the id | Critical | P1 | 2.0 | 2.0 | Personal data exposed to any logged-in student. |
| 2 | H-04 | Failed logins write the typed password to the server log | Critical | P1 | 1.0 | 3.0 | Real passwords end up in a file other people can read. Cheap to fix. |
| 3 | H-11 | Database outage shows the full stack trace, file paths and database user | Major | P2 | 1.0 | 4.0 | Gives an attacker a map of the server, and it shows on every page. |
| 4 | H-05 | Request form has no CSRF token | Major | P2 | 2.0 | 6.0 | Another site can file requests as a logged-in student. |
| 5 | H-07 | F5 after submitting files a second identical request | Major | P2 | 1.5 | 7.5 | Creates duplicate records the office has to clean up by hand. |
| 6 | H-09 | Staff queue takes 9 s with 500 requests; NFR-01 says 2 s | Major | P2 | 4.0 | 11.5 | Misses a written requirement on a page staff use all day. Most expensive item kept. |
| 7 | H-10 | Stylesheet removes focus outlines on every page | Major | P2 | 0.5 | 12.0 | Keyboard users cannot see where they are. Half an hour for every page. |
| 8 | H-14 | Staff queue shows submission times 8 hours behind | Minor | P2 | 2.0 | 14.0 | Staff can work around it, but they see it every day, and a wrong time can mean a missed pickup. |
| 9 | H-02 | Login heading reads "Registar Office" | Trivial | P2 | 0.25 | 14.25 | Cosmetic, but it is the first screen at the showcase and costs 15 minutes. |
| 10 | H-06 | Request status shown by colour alone | Major | P3 | 1.5 | 15.75 | Colour-blind users get no status at all. Last item that fits. |

**16-hour line: 15.75 h used, 0.25 h left. Nothing below fits.**

| Order | ID | Defect | Severity | Priority | Est. (h) | Running total (h) | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | H-03 | Monthly report crashes (500) for a month with no requests | Major | P3 | 3.0 | 18.75 | Deferred |
| 12 | H-12 | Logout is a GET link | Minor | P3 | 1.0 | 19.75 | Deferred |
| 13 | H-13 | Long purpose pushes the request table off the screen on phones | Minor | P3 | 1.0 | 20.75 | Deferred |
| 14 | H-08 | CSV export shows ñ garbled in Excel | Minor | P3 | 2.0 | 22.75 | Deferred |
| 15 | H-15 | Bulk import fails above 1,000 rows | Major | P4 | 5.0 | 27.75 | Deferred |

Check: fixed 15.75 h + deferred 12.0 h = 27.75 h. Deferred time is 12.0 h, which is above the 11.75 h minimum.

## Deferrals

One sentence each.

- **H-03:** The crash is real, but only the office head sees it, once a month, and only for a month with no requests, so 3 hours buy more elsewhere.
- **H-12:** A forced logout is a nuisance that exposes no data, and the hour went to fixes that protect data.
- **H-13:** It needs a very long purpose and a phone, and it is a layout problem, so it loses to every fix that protects data or a main task.
- **H-08:** The data in the file is correct, and people can open it through Excel's text import with UTF-8 chosen.
- **H-15:** The feature is planned for next semester and not shown at the showcase, so nobody can hit this failure yet.

## Known issues (copy into the README)

- Monthly report: the report page fails with an error for a month that has no requests.
- Logout: Log out is a plain link, so another page can sign a user out. No data is exposed.
- Phones: a very long purpose can push the request table past the edge of the screen.
- CSV export: names with ñ look garbled when the file is double-clicked in Excel. Import it with Data, From Text/CSV, and pick UTF-8.
- Bulk import of student accounts fails above 1,000 rows. The feature is not enabled in this release.
