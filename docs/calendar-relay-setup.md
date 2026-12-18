# Calendar relay setup

Done once, by the owner, for everyone. Users only paste their own links in the planner.

1. Create a free account at https://dash.cloudflare.com/sign-up. If it asks for a payment card, stop.
2. In the project folder, sign in (this opens a browser): `npx wrangler@4 login`
3. Deploy: `python3 scripts/deploy_relay.py`
   The first time, choose a `workers.dev` subdomain when asked. Note the address it prints, such as
   `https://planner-calendar-relay.<subdomain>.workers.dev`.
4. On GitHub: repository Settings, Secrets and variables, Actions, New repository secret.
   Name `VITE_CALENDAR_RELAY_URL`, value: that address.
5. Rebuild the site: Actions, the latest run on `main`, Re-run all jobs.

For local development add the same line to `.env.local`.

## What it does with data
It receives a calendar link and the user's sign-in token, checks the allowlist by reading the database
as that user, fetches the file and passes it back. It stores and logs nothing.

## Updating it
Changes under `relay/` are not deployed by CI. Run step 3 again.
