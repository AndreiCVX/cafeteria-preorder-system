# Source code inspection report

Final Laboratory 2, steps 13 and 14. Status: empty template. This file is for the report on the counterpart group's repository, so it stays blank until that inspection happens.

```
SOURCE CODE INSPECTION REPORT
Repository inspected   <url>              Commit   <hash>
Module(s)              <files>
Date                   <date>             Duration  <minutes>
Author (their group)   <name>
Reader / Inspector / Recorder / Moderator   <names>
```

## Findings

Find defects only. Do not discuss fixes.

| Finding | Location (file:line) | Checklist item | Severity | Description | Evidence |
| --- | --- | --- | --- | --- | --- |
| IN-01 | | | | | |

Summary: Critical _ · Major _ · Minor _ · Trivial _

Recommendation: Accept / Accept after fixes / Re-inspect

## Checklist

a. Every SQL query parameterised
b. Every user value escaped on output (`<%= %>`, never `<%- %>`)
c. Server-side validation on every input
d. Role and ownership checked on every protected route
e. Errors handled; nothing technical shown to the user
f. No secrets, keys or credentials in the source or the history
g. Names say what things are; no dead code
h. Functions do one thing and fit on one screen
i. AI-generated sections identified and covered by tests
j. Every requirement traceable to code and to a test

Helpful commands, run inside the cloned repository:

```
grep -rn "db.query(" routes models | grep -v "?"     # queries with no placeholder
grep -rn "<%-" views                                 # unescaped output
git log -p | grep -iE "password|secret|api[_-]?key" | head
```

After the inspection, send this report to the counterpart group, and open one GitHub issue per finding you receive, titled with the finding id and labelled `inspection`.
