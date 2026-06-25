# Public Boundary

This folder is meant to be safe for a public GitHub repository because it is a curated sample, not a copy of the production app.

Before publishing:

1. Create a fresh GitHub repository with no private history.
2. Copy the contents of this folder into the new repo root.
3. Confirm `.env*` files are ignored except `.env.example`.
4. Run `npm test`.
5. Run a secret scanner such as GitHub secret scanning or `gitleaks detect --no-git`.

Keep the real StockZeo repository, production database details, UI source, native app, deployment configs, telemetry setup, and private docs in a private repo.
