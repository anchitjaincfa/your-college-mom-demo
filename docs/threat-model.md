# Static-demo threat model

## System boundary

The M0 application is a static Vite build served by Vercel. It renders only bundled React code and local CSS. It contains no server-side application, database, accounts, forms, payment integration, messaging, support workflow, analytics SDK, cookies, third-party fonts, embeds, or application-level network calls.

## Data policy

The demo must never solicit, accept, or store personal, educational, financial, health, authentication, or other sensitive data. No secrets, API keys, credentials, user records, or production endpoints may be committed. The static UI is not a channel for real support requests.

## Threats and baseline controls

| Threat | Baseline control | Remaining risk |
| --- | --- | --- |
| Accidental search indexing | Meta robots, `robots.txt`, and `X-Robots-Tag` | These controls are advisory, not access control. |
| Unintended embedding/clickjacking | `frame-ancestors 'none'` response header | Header effectiveness must be checked on each deployment. |
| Script injection and unsafe browser capabilities | Strict CSP, no inline scripts, no inline styles, and restrictive Permissions-Policy | Future UI dependencies can change CSP needs and require review. |
| Content-type confusion and referrer leakage | `X-Content-Type-Options: nosniff` and `Referrer-Policy: no-referrer` | Hosting and browsers still have their own operational behavior. |
| Dependency/supply-chain regression | Pinned direct versions, Node pin, CI lint/typecheck/test/build | No lockfile exists yet; transitive versions can drift until the follow-up lockfile commit. |

## Explicit non-claims

This demo is not described as secure, hardened, private, compliant, audited, or free from all logging. Application code neither records input nor sets analytics cookies, but Vercel/CDN infrastructure may process ordinary request metadata such as IP address, user agent, and request path. Enable Vercel Deployment Protection for any deployment that must not be publicly reachable.

## Change gate

Before adding a form, account flow, external asset, analytics package, API, payment provider, messaging feature, or any user-provided data, update this threat model, the privacy disclosure, the CSP, and CI tests; then obtain a dedicated security and product review.
