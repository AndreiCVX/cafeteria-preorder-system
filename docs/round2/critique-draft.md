# Round 2 critique of the counterpart group's system

Final Laboratory 4, steps 9 and 10. Status: empty. This group has not attacked the counterpart system yet.

Counterpart system: ____________________    Live URL: ____________________    Date and time of the session: ____________________

Attack the system, never the group. No mockery, and no personal or gendered remarks (that is an automatic deduction of 5 points). Use accounts you created yourself with invented data.

## 30-minute attack list

Tick each item when done and write the finding id if it produced one.

| Done | Attack | Finding |
| --- | --- | --- |
| | Change an id in a URL (an order, a request, a record) while logged in as another user | |
| | Save a form page, delete the `_csrf` field, point `action` at their live URL, submit while logged in | |
| | Paste an over-long value into every text field (300 and 5,000 characters) | |
| | Put `<script>alert(1)</script>` in every text field, then view the saved value | |
| | Type `' OR 1=1 --` into the login fields | |
| | Open every privileged URL as an ordinary user | |
| | Log out, press Back, and reopen a private page | |
| | Submit a valid form and press F5 (duplicate record?) | |

## Round 1 fixes re-checked

| Round 1 item they said they fixed | Their evidence | Our re-check (steps and result) | Really fixed? |
| --- | --- | --- | --- |
| | | | |

## Findings

Every finding needs all five parts: exact steps, the result or a screenshot, what it violates, severity, and a concrete recommendation. Copy the block for each new finding.

```
Finding    R2-01  <short title>
Steps      1. <exact step>
           2. <exact step>
           3. <exact step>
Result     <what happened, or the screenshot file name>
Violates   <OWASP item, checklist item, or requirement>
Severity   Critical / Major / Minor / Trivial
Recommend  <a concrete change>
```
