# TURNOVER NOTE — CSPC Equipment Borrowing System

Written: December 26, 2026

1. Accounts
   - GitHub: repository owner holds the repository account and must transfer the owner role.
   - Render: the group member who created the service holds the owner account and must add the next group.
   - Database: the managed database account is held by the Render service owner; transfer access in the database provider.
   - Domain: no custom domain is currently required for the Render URL.

2. Secrets
   - Secrets live only in the Render environment settings.
   - Required values: `NODE_ENV`, `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL`, and `SESSION_SECRET`.
   - Rotate `DB_PASSWORD` in the database provider first, update it in Render, redeploy, and verify login.
   - Rotate `SESSION_SECRET` in Render, redeploy, and require users to sign in again.
   - Never paste secrets into GitHub, Markdown, screenshots, or Classroom.

3. When it fails
   - Check the hosting status page.
   - Read the Render app logs.
   - Check `/health`.
   - Verify database host, port, credentials, and TLS settings.
   - Check that `schema.sql` or required migrations have been applied.

4. Backups
   - Export the managed database with the provider's backup/export command.
   - Store exports outside the application repository and outside public folders.
   - A restore was not recorded in this handoff, so test a restore with invented data before relying on production data.

5. Known issues
   - See the Known Issues section in `README.md`.
   - Live account and browser-action evidence is still dependent on provider credentials.

6. Next steps
   - Confirm a clean deployment includes the current database-backed session store.
   - Run the full browser smoke test with at least one student and one privileged account.
   - Complete and sign the clean-clone test with another group.
