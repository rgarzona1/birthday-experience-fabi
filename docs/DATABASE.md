# Database and media

## Status

The independent Supabase project `zppvoxyqvdaeqmfwepww` is connected. `letters` and `letter_media` use row-level security and grant no access to anonymous or authenticated roles. The private `letter-media` bucket has a 50,000,000-byte per-object ceiling and the six allowed MIME types.

The submission-intent migration is version `20261224191541`. Private access was applied as `20261224211300`: its two tables have RLS enabled, no `anon` or `authenticated` table privileges, and its functions are executable only by `service_role`. Synthetic test users, letters, media, settings and rate-limit entries were removed after verification.

## Confirmed requirements

- Each letter contains a sender name, an optional relationship, a message and optional media.
- A letter may contain up to five files.
- Individual photographs may be up to 15 MB; videos may be up to 50 MB and 60 seconds.
- The combined attachments for one letter may be up to 100 MB.
- Letters and media are retained until manually deleted. Deletion and operational access must be implemented and verified; retention is not automatic cleanup.
- Submitted content remains private. New letters default to `approved` and become visible automatically after the reveal; there is no manual approval step.

For these limits, 1 MB means 1,000,000 bytes. The browser provides early checks. The API independently downloads files from Storage and verifies signatures, actual bytes, total size and video duration. The deployed migrations enforce individual recorded sizes, positions 0–4 and the total size during finalization; letter/media insertion and intent completion occur in one database transaction.

## Data

- **Letters:** identifier, sender, optional relationship, message, creation time and status. New letters default to `approved`; `archived` and `deleting` are hidden from the recipient.
- **Media:** association to a letter, unique object path, media type, byte count, duration and unique position from 0 to 4. The server verifies these values before writing them.
- **Upload intentions:** idempotency, hashed requester identity, a one-hour expiration, verification-attempt cap and authorized temporary object paths.
- **Private access:** one salted recipient password hash and persistent per-scope rate limits. The administrator's account is managed by Supabase Auth.

The database enforces relationships, valid states and uniqueness on the first deployed tables. PostgreSQL transactions do not include Storage operations: failures require explicit compensation and reconciliation. Temporary upload intentions expire after one hour; a daily scheduled cleanup removes abandoned intentions and their objects. Confirmed letters and media remain until manually deleted.

## Access boundaries

- No direct public reading of letters, metadata or storage objects.
- Only `approved` content is available in the album, after the reveal and authentication.
- Browser clients must not receive service-role credentials.
- Administrative and recipient access have passed synthetic local integration tests and are deployed; the user confirmed both real access flows.
- RLS, table grants and service-role-only execution were verified in the target database. Bucket privacy and size/type limits were also verified.
- `vercel.json` schedules daily cleanup of expired upload intents. The task requires a server-side `CRON_SECRET` to be configured in the deployment environment before it can run.

See [SECURITY.md](SECURITY.md) for validation and operational concerns.
