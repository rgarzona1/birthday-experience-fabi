# Database and media — Phase 3 preparation

## Status

The application currently has no configured database or storage. A new, independent Supabase project must be created and explicitly connected before any remote changes. The Supabase project previously visible in the development environment has not been selected for this experience and must not be modified.

The schema, migrations, policies, upload flow and real submissions described below are planned, not implemented or verified.

## Confirmed requirements

- Each letter contains a sender name, an optional relationship, a message and optional media.
- A letter may contain up to five files.
- Individual photographs may be up to 15 MB; videos may be up to 50 MB and 60 seconds.
- The combined attachments for one letter may be up to 100 MB.
- Letters and media are retained until manually deleted. Deletion and operational access must be implemented and verified; retention is not automatic cleanup.
- Submitted content must remain private and await moderation. The Phase 2 sample album is not protected and must never contain real submissions.

Before implementation, define the exact byte interpretation of MB and enforce one consistent definition in the interface and server. Client checks improve feedback but are not security controls.

## Planned data

- **Letters:** identifier, sender, optional relationship, message, creation time and moderation status.
- **Media:** association to a letter, private object path, verified media type, actual byte count and video duration where applicable.
- **Upload intentions:** unique idempotency identifier, expiration, state and authorized temporary object paths.

The database must enforce relationships, valid states and useful uniqueness constraints. PostgreSQL transactions do not include Storage operations: failures require explicit compensation and reconciliation. Temporary upload retention is separate from the confirmed retention of submitted letters and must be designed and monitored.

## Access boundaries

- No direct public reading of letters, metadata or storage objects.
- Pending content is not available in the album.
- Browser clients must not receive service-role credentials.
- Administrative and recipient access will be implemented and verified in Phase 4; until then no real data should be exposed through those screens.
- Apply and verify row-level security, grants and private bucket settings in the actual target project; writing a migration alone does not establish their deployed state.

See [SECURITY.md](SECURITY.md) for validation and operational concerns.
