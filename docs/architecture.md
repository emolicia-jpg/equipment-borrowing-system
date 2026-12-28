# Architecture Note

## System diagram

```text
Browser
  -> Express routes
       -> validation / middleware / models
            -> MySQL
       -> EJS views -> Browser
```

Sessions are stored in MySQL in production through `express-mysql-session`. Vitest tests use the default in-memory session store.

## Folder responsibilities

- `routes/`: HTTP endpoints, authorization entry points, and request orchestration.
- `config/`: Database connection and role configuration.
- `middleware/`: Authentication and CSRF protection.
- `utils/`: Validation, notifications, audits, and upload helpers.
- `views/`: Server-rendered EJS pages.
- `public/`: Browser CSS, JavaScript, and images.
- `schema.sql`: Complete production and development database schema.
- `migrations/`: Incremental schema changes for existing installations.
- `tests/`: Unit tests, route tests, reset scripts, and session helpers.
- `docs/`: Laboratory reports, architecture, schema, deployment records, and user guidance.
