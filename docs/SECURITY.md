# Security and privacy

## Current status

Submission and server-side media verification are deployed. Phase 4 private access is implemented locally, its migration is applied, and synthetic authenticated tests passed. The user reports configuring real credentials; the Phase 4 application is not yet deployed or verified.

The confirmed project has six RLS-enabled tables and a private `letter-media` bucket. Public roles have no table privileges; private-access functions are restricted to `service_role`. RLS without public policies is intentional for these server-only tables.

## Requirements for submissions

- Validate fields, file counts and actual content on the server. Do not trust browser MIME types, filenames, declared sizes or client-side duration checks.
- Verify actual file size and type and enforce video duration before accepting a submission. Handle unsupported and unverifiable files explicitly.
- Use private storage and unpredictable object paths. A temporary upload authorization is a credential: do not log it or expose it beyond its intended recipient.
- Protect public submission endpoints against abuse with a persistent, monitored rate limit and a trusted proxy configuration.
- Make retries idempotent and distinguish incomplete uploads from finalized submissions.
- The local API code limits new intents to five per hashed client address per hour and verification to five attempts per intent.
- Reconcile temporary objects and partial failures. A database transaction cannot roll back a Storage upload.
- Avoid logging messages, file contents, credentials and signed URLs.
- Limit resources consumed by media inspection and assess malicious files and metadata; checking signatures alone is not malware scanning.

## Retention and deletion

Confirmed letters and media are retained until manually deleted. The local administrator workflow first hides a letter, removes its Storage objects, then removes database records. A partial failure remains hidden and can be retried. Temporary or abandoned uploads have a separate expiration policy.

The scheduled cleanup route needs `CRON_SECRET` set in the deployment environment. It expires abandoned upload intents; confirmed letters and media remain until manually deleted.

## Private access and remaining work

- The administrator authenticates with Supabase Auth and is restricted by `ADMIN_USER_ID`. The recipient uses a salted scrypt password hash, without a Supabase account. Changing it invalidates prior recipient sessions.
- Encrypted HTTP-only sessions last at most one hour. Private endpoints check authorization, return `no-store`, and use persistent per-address login limits; mutating requests require the same origin. Album access also checks the reveal date.
- Signed media URLs are credentials valid for five minutes and may continue working until expiry after a letter is archived or deleted. Do not share or log them.
- The new database default is already `approved`, while the existing production application may still describe review until Phase 4 is deployed. Nothing is publicly readable through database grants or the private bucket.
- The user reports configuring a real administrator and `PRIVATE_SESSION_SECRET` in Vercel; verify access after deployment using [Tutorial 04](tutorials/04-authentication-and-security.md). The scheduled cron execution remains unverified.
- Supabase's security advisor reports leaked-password protection disabled. Enable it if available on the project's plan; use a strong unique administrator password regardless. See [Supabase password security](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).
