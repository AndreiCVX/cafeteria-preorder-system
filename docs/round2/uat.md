# User acceptance testing (UAT)

Final Laboratory 4, steps 3 to 6. Status: not run. No participant has tried the system yet, so there are no results below.

UAT means an intended user does a real task on the deployed system, unaided, while you watch in silence. A groupmate clicking through the happy path is not UAT.

## Before the session

- Recruit two or three people who match a real role: a student or staff member who has ordered from the campus cafeteria, and ideally a member of the cafeteria staff.
- Tell each person it takes 15 minutes, that the system is being tested and not them, and that their name will not be recorded. Use "P1", "P2" and so on in this file.
- Prepare one account for each participant with invented data. Do not use the demo accounts.
- One member gives the task and then says nothing. One member records.
- If a participant is stuck for more than 2 minutes, mark the task as not completed and move on.

## Tasks (goals only; never say which button to press)

| Role | Goal, word for word |
| --- | --- |
| Customer | "Your class ends at 11:45 and you want a chicken adobo rice meal and an iced tea waiting for you at lunch. Get that set up, then find out whether the kitchen has started on it." |
| Staff | "Find the order that is due for pickup first, let the customer know you have started on it, and show when it is packed and ready." |
| Admin | "A new cafeteria helper has signed up. Give them the access they need to work the order queue. Then find out how much the cafeteria sold this week." |

Edit these if your real users' tasks are different, and keep them as goals.

## Records

Copy one block per session.

```
Participant  P_ - <role, first use or not>     (no names)
Date         <date>          Device  <phone/laptop, browser>
Task         <the goal you gave, word for word>
Result       Completed / Not completed      Time  <min s>

Observations
 <m:ss>  <hesitation longer than about 5 s, wrong turn, or question asked aloud>   -> DEF-0__ <severity>/<priority>

Afterwards
 Confusing:  "<their words>"
 Expected:   <what they expected to happen>
```

## Summary (fill in after the last session)

| Item | Value |
| --- | --- |
| Participants | |
| Tasks | |
| Completion rate | |
| Median time | |
| Defects produced | (list DEF ids, each logged in `docs/testing/defect-log.md` with severity and priority) |
| Worst finding | |
| What we changed | |

Every finding becomes a defect or an enhancement in the defect log, with severity and priority, and is linked from here. Under the code freeze only Critical and P1 items are fixed; everything else goes into the README's Known issues, in plain language, with the reason.
