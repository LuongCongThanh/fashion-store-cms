---
name: api-security-review
description: Static, read-only security review of the CMS client and the pinned API Contract. Use when a change touches Session or tokens, HttpClient, permissions, uploads, rendering of untrusted data or client env/config, or when the user asks for an API security review.
---

# API security review

A **static** review: read source, config and the pinned API Contract, then report. Evidence is a `file:line` or a contract operation. Sending requests to a running service, active scanning and using credentials are outside this skill, and so is editing code: the user decides what to fix.

The client is never the authorization boundary. A permission check here is UX; whether Backend enforces it (BOLA, BFLA, rate limits, SSRF) can only be verified in the Backend repo. Report such doubts under *Verify in Backend*, not as CMS findings.

## Steps

1. **Pin the scope.** Take the diff, module or question the user named; with none, review the whole client surface below. Read `docs/canonical/architecture/http-session.md`, plus `docs/canonical/adr/0003-backend-api-boundary.md` when endpoints or contract types are in scope.
2. **Walk the checklist.** Give every row in scope a result: finding, clean (with the evidence read) or not applicable.
3. **Try to disprove each finding.** Trace it from source to sink, and look for the guard, type or test that already prevents it. Keep only what survives; label what static reading cannot settle as *unconfirmed*.
4. **Report** in the format below.

## Checklist

| Area | Start at | Check |
| --- | --- | --- |
| Session and tokens | `src/shared/api/session/`, `src/app/runtime.ts` | The access token stays in memory: absent from Web Storage, URLs, logs and error messages. Logout and expired session clear the token, user and Query cache. |
| HTTP client | `src/shared/api/client/` | Tokens go only to the Backend base URL. Every `skipAuth` call is meant to be anonymous. A failed refresh cannot loop. Errors shown to the user carry no internal detail. |
| Permissions | `src/app/router/guards.ts`, `*.routes.ts`, `src/layouts/navigation.ts`, `can()` callers | Each protected route and action declares the `Permission` its contract operation needs. Checks use permissions, not role names. `PendingPermission` is never granted. |
| Navigation | `redirect` query handling, dynamic `href` and `window.open` | Redirect targets stay inside the app. Links built from data allow only safe URL schemes. |
| Untrusted data | `v-html`, `innerHTML`, rich text, image URLs | Backend or user content is rendered escaped or sanitized. |
| Requests | `src/modules/*/lib/api/` | Bodies send only the fields the form owns. IDs and filters go through typed params, not string-built paths. `*.pending-api.ts` calls are listed as unverified against the contract. |
| Uploads | `src/modules/products/lib/services/storageUpload.service.ts` | Requests to storage carry no token or cookies. Type and size are checked before upload. |
| API Contract | `src/shared/api/generated/api.generated.ts`, `OPENAPI_URL` in `.env.development` | Responses the client reads expose no secret or needless personal data. Each operation in scope declares its auth and 401/403 responses. |
| Config and delivery | `.env.*` tracked by git, `vite.config.ts`, `src/pwa/`, `docker/nginx.conf` | `VITE_*` values are public by design. The service worker does not cache authenticated responses. Security headers are set here or known to be set upstream. |

## Report

Write the report in Vietnamese, in the reply, most severe first. For each finding:

- **Severity**: high, medium or low, judged by what an attacker gains in this app.
- **Evidence**: `file:line` or contract operation, with its OWASP API Security Top 10 (2023) category when one fits.
- **Scenario**: who does what, and what they get.
- **Fix**: the smallest change, at the layer that owns the behavior.

Then list *Verify in Backend*, the checklist rows found clean, and what was not reviewed.
