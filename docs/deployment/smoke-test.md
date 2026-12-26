# Smoke test of the live site

Status: not run yet. Run it after every deployment and fill in the tables. Replace `https://YOUR-APP.example` with the live URL. Use invented accounts only, and crop screenshots so no real name or email shows.

Live URL: ____________________    Date and time: ____________________    Commit: ____________________

## Terminal checks

```
curl -i https://YOUR-APP.example/health
curl -i https://YOUR-APP.example/orders
```

| Check | Expected | Result (paste the status line) |
| --- | --- | --- |
| `curl /health` | Status 200 and `{"status":"ok"}` | |
| `curl /orders` (a protected page) | 302 or 303 with `Location: /login` | |

Paste the full terminal output below this line.

## Browser checks

| # | Check | Expected | Pass / Fail | Screenshot |
| --- | --- | --- | --- | --- |
| 1 | Register a fresh account | Account created; no error page | | `img/smoke-1-register.png` |
| 2 | Log in with it | Lands on /menu | | `img/smoke-2-login.png` |
| 3 | Place a pre-order (1 Iced Tea, pickup tomorrow at 12:00) | "Order #<id> placed!" and the order in My orders | | `img/smoke-3-order.png` |
| 4 | Log in as a staff account, open Orders, click "Start preparing" on that order | The order moves to preparing; the customer sees the change after reloading My orders | | `img/smoke-4-staff.png` |
| 5 | Log out, then open /orders | Redirected to /login | | `img/smoke-5-logout.png` |

Restart check (needed for the session-store mark): log in, restart the app from the host's dashboard, reload the page. You should still be logged in. Screenshot: `img/smoke-restart.png`.
