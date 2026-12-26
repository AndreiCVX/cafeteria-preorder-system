# Turnover note: Cafeteria Pre-order System

Written: ____________________    For: the group or person who takes this system over.

Lines with a blank are things only the team can fill in. Never write a password or the session secret here.

## 1. Accounts

| Account | Held by | How to transfer |
| --- | --- | --- |
| Hosting service | ____________________ | Add the new owner as a team member, then remove the old one |
| Managed database | ____________________ | Create a user for the new owner, then change the app's `DB_USER` and `DB_PASSWORD` on the host |
| GitHub repository | ____________________ | Settings, Collaborators, add the new owner; or Transfer ownership |
| Domain (if any) | ____________________ | Use the registrar's transfer steps |

## 2. Secrets

All secrets live in the host's environment settings only: `DB_PASSWORD` and `SESSION_SECRET`. None is in the repository.

To rotate `SESSION_SECRET`:
1. Run `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
2. Paste the result into the host's settings as `SESSION_SECRET`, and save.
3. Redeploy. Everyone is logged out once, which is expected.

To rotate `DB_PASSWORD`:
1. In the database's dashboard, set a new password for the app's user.
2. Paste the same password into `DB_PASSWORD` on the host.
3. Redeploy, then run the smoke test.

## 3. When it fails

Check in this order:
1. The host's status page. If the host is down, nothing in the app will help.
2. The app logs on the host. Look for the first error after the last deploy.
3. `curl -i https://<live-url>/health`. A 200 means the app is running; anything else means it is not.
4. The database connection. Look for ECONNREFUSED, ETIMEDOUT or ER_ACCESS_DENIED_ERROR in the logs; check `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_SSL` on the host.

Symptoms seen before:

| Symptom | Likely cause |
| --- | --- |
| Restart loop, "No open ports detected" | The app is not reading `process.env.PORT` |
| Login works, then every page logs you out | `NODE_ENV=production` is missing, so cookies are secure but the proxy is not trusted |
| 403 on every form | Sessions are not persisting; check the session store, the `sessions` table and `SESSION_SECRET` |
| `ER_NO_SUCH_TABLE` | The schema was never applied to this database |

## 4. Backups

Backup command: `mysqldump -h <host> -P <port> -u <user> -p --ssl-mode=REQUIRED <dbname> > backup-YYYY-MM-DD.sql`
Where backups are kept: ____________________
Last restore tested on: ____________________ (a backup that was never restored is not a backup)

## 5. Known issues

See the "Known issues" section of `README.md`.

## 6. Next steps

1. ____________________
2. ____________________
3. ____________________
