# Security and privacy — Phase 3 preparation

## Current status

The existing form, recipient screen and album are frontend demonstrations. They do not persist data, authenticate users or protect an album. Do not enter real private content until the submission and access controls have been implemented and verified.

The connected Supabase project was not confirmed as belonging to this experience. No database or Storage changes have been made there.

## Requirements for submissions

- Validate fields, file counts and actual content on the server. Do not trust browser MIME types, filenames, declared sizes or client-side duration checks.
- Verify actual file size and type and enforce video duration before accepting a submission. Handle unsupported and unverifiable files explicitly.
- Use private storage and unpredictable object paths. A temporary upload authorization is a credential: do not log it or expose it beyond its intended recipient.
- Protect public submission endpoints against abuse with a persistent, monitored rate limit and a trusted proxy configuration.
- Make retries idempotent and distinguish incomplete uploads, pending moderation and finalized submissions.
- Reconcile temporary objects and partial failures. A database transaction cannot roll back a Storage upload.
- Avoid logging messages, file contents, credentials and signed URLs.
- Limit resources consumed by media inspection and assess malicious files and metadata; checking signatures alone is not malware scanning.

## Retention and deletion

Confirmed letters and media are to be retained until manually deleted. An authorized deletion workflow must cover both the database and Storage, report partial failures and provide reconciliation. Temporary or abandoned uploads need their own expiration policy.

## Remaining phases

Phase 4 must implement and test administrative authentication, moderation, recipient authorization and protected media access. Security of the future system cannot be inferred from the current frontend or from policies that have not been deployed and tested.
