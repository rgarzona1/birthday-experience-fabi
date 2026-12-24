# Database and media — Phase 3

## Status

The independent Supabase project `zppvoxyqvdaeqmfwepww` is connected. The first migration has been applied there: `letters` and `letter_media` are empty, use row-level security, and grant no access to anonymous or authenticated roles. The private `letter-media` bucket has a 50,000,000-byte per-object ceiling and the six allowed MIME types.

The submission-intent migration was applied to the verified project as version `20261224191541` (`add_letter_submission_intents`). Both new tables have RLS enabled, no privileges for `anon` or `authenticated`, and service-role-only function execution. Synthetic end-to-end submissions succeeded both without media and with a signed PNG upload; an idempotent retry returned the completed result. All synthetic rows, the uploaded object and the associated rate-limit row were removed afterward. All four tables are empty, the bucket remains private, and the local migration filename matches the remote version.

## Confirmed requirements

- Each letter contains a sender name, an optional relationship, a message and optional media.
- A letter may contain up to five files.
- Individual photographs may be up to 15 MB; videos may be up to 50 MB and 60 seconds.
- The combined attachments for one letter may be up to 100 MB.
- Letters and media are retained until manually deleted. Deletion and operational access must be implemented and verified; retention is not automatic cleanup.
- Submitted content must remain private and await moderation. The Phase 2 sample album is not protected and must never contain real submissions.

For these limits, 1 MB means 1,000,000 bytes. The browser provides early checks. The API independently downloads files from Storage and verifies signatures, actual bytes, total size and video duration. The deployed migrations enforce individual recorded sizes, positions 0–4 and the total size during finalization; letter/media insertion and intent completion occur in one database transaction.

## Planned data

- **Letters:** identifier, sender, optional relationship, message, creation time and moderation status. New letters default to `pending`.
- **Media:** association to a letter, unique object path, media type, byte count, duration and unique position from 0 to 4. The eventual server must verify these values before writing them.
- **Upload intentions:** defined locally with idempotency, hashed requester identity, a one-hour expiration, a per-intent verification-attempt cap and authorized temporary object paths. The migration remains unapplied remotely.

The database enforces relationships, valid states and uniqueness on the first deployed tables. PostgreSQL transactions do not include Storage operations: failures require explicit compensation and reconciliation. Temporary upload intentions expire after one hour; a daily scheduled cleanup removes abandoned intentions and their objects. Confirmed letters and media remain until manually deleted.

## Access boundaries

- No direct public reading of letters, metadata or storage objects.
- Pending content is not available in the album.
- Browser clients must not receive service-role credentials.
- Administrative and recipient access will be implemented and verified in Phase 4; until then no real data should be exposed through those screens.
- RLS and table grants on the first two tables were verified in the target database. Bucket privacy and configured size/type limits were also verified. The signed upload and media-verification code is implemented locally but cannot be integration-tested until the second migration is applied.
- `vercel.json` schedules daily cleanup of expired upload intents. The task requires a server-side `CRON_SECRET` to be configured in the deployment environment before it can run.

See [SECURITY.md](SECURITY.md) for validation and operational concerns.
