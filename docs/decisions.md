# M0 engineering decisions

This record captures the outcomes of four Claude planning review rounds. It is a synthesis, not a transcript.

## 1. Indexing controls are not access control

Claude noted that `robots.txt` and `noindex`/`X-Robots-Tag` are only crawler guidance; they do not make a deployment private. The baseline includes both to reduce accidental discovery and documents that Vercel Deployment Protection is required before any non-public pre-production material is deployed. No sensitive content belongs in this demo.

## 2. A bootstrap without a lockfile is not fully reproducible

Claude identified that `npm install` without a committed lockfile can resolve different transitive versions over time. Because this M0 is authored through GitHub's remote API with no local dependency install, the project uses `npm install`, exact direct dependency versions, and exact Node/npm engines. The next dependency-maintenance change must commit `package-lock.json` and switch CI to `npm ci`.

## 3. Strict CSP requires a Vite adjustment

Claude identified Vite's default module-preload polyfill as an inline script that conflicts with `script-src 'self'` when `unsafe-inline` is intentionally absent. `vite.config.ts` disables that polyfill, retaining a static build with an external module script and a strict CSP. The policy is sent as a Vercel response header so `frame-ancestors` is effective.

## 4. Disclosures must be narrow and falsifiable

Claude cautioned against broad promises such as “secure,” “fully private,” or “nothing is logged.” The README and threat model instead say precisely that the application has no input capture, app backend, analytics, or persistence, while recognizing that a host/CDN can process standard request metadata. No security certification or compliance claim is made.
