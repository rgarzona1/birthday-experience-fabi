# Security and privacy — Phase 3 preparation

## Current status

Submission endpoints and server-side media verification are implemented and the required migrations are applied to Supabase. Synthetic integration tests passed for a no-media letter, a signed PNG upload and an idempotent retry; test rows and the uploaded object were removed afterward. The recipient screen and album remain frontend demonstrations: they do not authenticate users or protect an album.

The confirmed project has four empty tables with RLS enabled and no anonymous or authenticated table privileges on the submission tables, and a private `letter-media` bucket. Table privileges, function execution grants and bucket settings were checked against the deployed project.

## Requirements for submissions

- Validate fields, file counts and actual content on the server. Do not trust browser MIME types, filenames, declared sizes or client-side duration checks.
- Verify actual file size and type and enforce video duration before accepting a submission. Handle unsupported and unverifiable files explicitly.
- Use private storage and unpredictable object paths. A temporary upload authorization is a credential: do not log it or expose it beyond its intended recipient.
- Protect public submission endpoints against abuse with a persistent, monitored rate limit and a trusted proxy configuration.
- Make retries idempotent and distinguish incomplete uploads, pending moderation and finalized submissions.
- The local API code limits new intents to five per hashed client address per hour and verification to five attempts per intent.
- Reconcile temporary objects and partial failures. A database transaction cannot roll back a Storage upload.
- Avoid logging messages, file contents, credentials and signed URLs.
- Limit resources consumed by media inspection and assess malicious files and metadata; checking signatures alone is not malware scanning.

## Retention and deletion

Confirmed letters and media are to be retained until manually deleted. An authorized deletion workflow must cover both the database and Storage, report partial failures and provide reconciliation. Temporary or abandoned uploads need their own expiration policy.

The scheduled cleanup route needs `CRON_SECRET` set in the deployment environment. It expires abandoned upload intents; confirmed letters and media remain until manually deleted.

## Remaining phases

Phase 3 still needs the deployment `CRON_SECRET` configured and cleanup verified in the deployed environment. Phase 4 must implement and test administrative authentication, moderation, recipient authorization and protected media access. Security of the future system cannot be inferred from the current frontend or from policies that have not been deployed and tested.
