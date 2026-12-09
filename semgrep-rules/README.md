# Custom Semgrep rules

Each rule is a `.yaml` file with a test fixture of the same name. The fixture marks code
the rule must flag (`// ruleid: <id>`) and code it must leave alone (`// ok: <id>`).

```bash
semgrep --test semgrep-rules/                                  # run every rule's tests
semgrep scan --config semgrep-rules/ --metrics=off src/        # scan the app
```

Severity decides what blocks a merge: `ERROR` blocks, `WARNING` reports only.

## Roadmap

| Status | Rule | Catches | OWASP 2025 | Severity | Week |
|---|---|---|---|---|---|
| Done | `express-missing-authorization` | Data-changing routes without `requireAuth` | A01 | ERROR | 1 |
| To do | `jwt-verify-without-algorithms` | `jwt.verify()` with no pinned `algorithms` | A07 | ERROR | 5 |
| To do | `sql-built-from-strings` | Queries built with `+` or template literals | A05 | ERROR | 5 |
| To do | `weak-password-hashing` | MD5/SHA-1 for passwords; `Math.random()` for tokens | A04 | ERROR | 6 |
| To do | `insecure-session-cookie` | Cookies missing `httpOnly`, `secure` or `sameSite` | A02 | WARNING | 6 |
| To do | `llm-prompt-concatenation` | User input concatenated into a system prompt | LLM01 | ERROR | 7 |
| To do | `llm-output-unencoded` | Model output written to HTML without encoding | A05 / LLM05 | ERROR | 7 |
| To do | `llm-tool-missing-authorization` | AI tool functions that skip the user's authorization | A01 / LLM06 | ERROR | 7 |
| To do | `hardcoded-ai-api-key` | AI provider keys in source | A04 | ERROR | 7 |

Use `express-missing-authorization.yaml` as the template: a clear message that says how to
fix the problem, OWASP and CWE metadata, and a fixture with both true and false positives.
