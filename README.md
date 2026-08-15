# Your College Mom — concept demo

A private, static, disclosure-minimizing campus-support concept demo. This branch establishes the delivery and safety baseline; it does **not** implement the product.

## What this currently is

- A Vite + React + TypeScript shell with a visible prototype disclosure.
- A CI baseline that installs, lints, typechecks, tests, and builds the project.
- Vercel routing and browser security headers appropriate for a static demo.

## What this is not

There are no accounts or authentication, payments, messaging, support services, forms, backend APIs, persistence, analytics, cookies, or real user data. Do not enter personal, educational, financial, health, or other sensitive information.

The application code does not capture input or send app-level data to third parties. This is not a promise that hosting providers create no operational logs: Vercel and its CDN may process standard request metadata. This repository makes no claim of security certification, legal compliance, or complete privacy.

## Development

Use Node 22.14.0 and npm 10.9.2:

```bash
npm install
npm run lint
npm run typecheck
npm run test
npm run build
```

No lockfile is intentionally committed in this M0 remote-only bootstrap. Direct dependencies and the runtime are pinned, but transitive dependency resolution can still vary. The next dependency-maintenance commit must generate and commit `package-lock.json`, then change CI to `npm ci`.

## Deployment

`vercel.json` supplies SPA rewrites and defense-in-depth browser headers. Robots directives and `X-Robots-Tag` reduce indexing but do not restrict access. Enable Vercel Deployment Protection before placing any non-public pre-production content behind a deployment.
