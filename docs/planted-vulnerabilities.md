# Planted vulnerabilities

Each `vuln/*` branch adds one realistic flaw on top of `main`. Open each as a pull request
to show the pipeline blocking it, then close it (or fix it in a follow-up commit for a
before-and-after demo).

| Branch | Flaw | OWASP 2025 | Expected to be caught by | Works from |
|---|---|---|---|---|
| `vuln/missing-auth` | New refund route with no `requireAuth` | A01 | Semgrep: `express-missing-authorization` | Week 1 |
| `vuln/hardcoded-secret` | JWT secret written into source | A04 | Gitleaks | Week 4 |
| `vuln/outdated-dependency` | `jsonwebtoken` downgraded to 8.5.1 | A03 | OSV-Scanner | Week 4 |
| `vuln/sql-injection` | Order search built with string concatenation | A05 | Semgrep: `sql-built-from-strings` (you write it) | Week 5 |
| `vuln/weak-hashing` | Passwords hashed with MD5 | A04 | Semgrep: `weak-password-hashing` (you write it) | Week 6 |
| `vuln/insecure-cookie` | Session cookie readable from JavaScript | A02 | Semgrep: `insecure-session-cookie` (you write it) | Week 6 |
| `vuln/idor` | Order lookup drops the ownership check | A01 | **Not caught by tooling.** Code review and the test suite | Week 2 |

The last row is deliberate. Pattern-based tools cannot tell that a query is missing
`AND user_id = ?`, because nothing about the code looks wrong in isolation. Use it in the
write-up and in interviews to explain what automated scanning can and cannot do, and why
`npm test` includes a cross-user access test.

## Before pushing these branches to GitHub

- The secret on `vuln/hardcoded-secret` is random and fake. It uses a generic format, so
  GitHub push protection should not block the push; Gitleaks still flags it.
- Keep the repository public if you want findings shown inline on pull requests. Code
  scanning (SARIF upload) is free for public repositories.
