# secure-pipeline-demo

A small Express API guarded by a CI security pipeline. Every pull request is scanned for
leaked secrets, vulnerable dependencies and insecure code, and high-severity findings
block the merge.

| Check | Tool | Blocks merge on |
|---|---|---|
| Tests | `npm test` (security tests) | Any failing test |
| Secrets | Gitleaks | Any secret found in the PR's commits |
| Dependencies | OSV-Scanner | A newly added known vulnerability |
| Code | Semgrep with custom rules | Any `ERROR`-severity finding |

## What's here

```
src/                     Demo app: register, log in, manage your own orders
test/                    Security tests (auth, cross-user access, forged tokens)
semgrep-rules/           Custom Semgrep rules, each with a test fixture
.github/workflows/       The security pipeline
docs/threat-model.md     Threat model, including a planned AI feature
docs/planted-vulnerabilities.md   The vuln/* demo branches and what should catch each
```

## Run it

Requires Node.js 22.13 or later (uses the built-in `node:sqlite`).

```bash
npm install
npm test              # security tests
npm start             # http://localhost:3000
```

Try it:

```bash
curl -c jar -H 'content-type: application/json' -d '{"email":"a@example.com","password":"correct horse"}' localhost:3000/auth/register
curl -c jar -H 'content-type: application/json' -d '{"email":"a@example.com","password":"correct horse"}' localhost:3000/auth/login
curl -b jar -H 'content-type: application/json' -d '{"item":"book"}' localhost:3000/orders
curl -b jar localhost:3000/orders
```

## Run the scanners locally

```bash
pipx install semgrep            # or: pip install semgrep
npm run semgrep:test            # every custom rule against its fixture
npm run semgrep                 # scan the app
gitleaks dir .                  # secrets
osv-scanner scan source -r .    # dependencies
```

## Security conventions the pipeline enforces

- **Every data-changing route names `requireAuth` explicitly.** Public routes
  (register, log in) carry a `nosemgrep` comment that states why.
- **Every query on user data is scoped to `req.user.id`.** Another user's record returns 404,
  the same as a missing one.
- **Secrets come from the environment.** The app refuses to start in production without `JWT_SECRET`.
- **JWT verification pins the algorithm** (`HS256`), so unsigned or re-signed tokens are rejected.
- **Session cookies are `HttpOnly`, `SameSite=Strict`, and `Secure` in production.**
- **Errors fail closed:** details go to the log, never to the caller.

## GitHub setup

1. Push to a **public** repository (code scanning results are free there).
2. Settings → Branches → add a rule for `main` → require the `security` checks to pass.
3. Push the `vuln/*` branches and open a PR from each to watch the pipeline respond.

## Status

| Week | Milestone | Status |
|---|---|---|
| 1 | Repo, demo app, security tests, first custom rule, pipeline | Done |
| 2 | Review the app; adjust planted flaws | |
| 3 | Threat model, including the planned AI feature | |
| 4 | Gitleaks + OSV-Scanner verified on real PRs | |
| 5-6 | Core rules: JWT, SQL, weak crypto, cookies | |
| 7 | AI-specific rules | |
| 8 | Merge gate tuning, false-positive review | |
| 9 | Before-and-after PRs, AI summary of findings (stretch), write-up | |
