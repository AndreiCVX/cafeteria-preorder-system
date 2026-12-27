# Deployment record

Fill in step 6 before choosing the host, then add one DEPLOYMENT block for every release.

## Host check (step 6)

Host: ____________________    Checked on: ____________________

| Check | Answer |
| --- | --- |
| Free use lasts until Week 18 | |
| Managed MySQL, or a database the host can reach | |
| Sign-up works without a credit card the group lacks | |
| Sleeps when idle? (cold start time) | |
| Readable logs (where?) | |
| Automatic HTTPS | |

## Settings on the host

| Setting | Value |
| --- | --- |
| Build command | `npm ci` |
| Start command | `npm start` |
| Node version | 20 or newer (`engines` in package.json) |
| Variables | Every name in `.env.example`, with real values. `NODE_ENV=production`. `DB_SSL=true` if the database requires TLS. Leave `SEED_PASSWORD` out. |
| Schema | Apply once with `npm run schema` (run it with the production variables), or `mysql -h <host> -P <port> -u <user> -p <dbname> < schema.sql` after removing the first two statements (CREATE DATABASE and USE) |

Never write a real password or the session secret in this file.

## Releases

```
DEPLOYMENT  1
Date        <date, time>                 By   <name>
Commit      <hash> (main)
Target      <host> / <app name>
Changes     <issues or PRs included>
Schema      None | applied schema.sql | migration <file>
Smoke       /health 200 · login OK · main task OK · privileged action OK · logout redirect OK
Rollback    <the host's command or steps to return to the previous release>
```
