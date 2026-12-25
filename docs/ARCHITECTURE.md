# Architecture Proposal

## Evidence and adaptation

The Birthday Experience skill describes a Next.js App Router, React, TypeScript and Supabase implementation as an adaptable reference, not as a confirmed state of the new project.

The project has an independent Supabase project. Submission and private-access migrations are applied; the Phase 4 interface and authorization are implemented locally and have passed synthetic integration tests, but are not yet deployed.

## Recommended starting stack

| Technology | Proposed role |
|---|---|
| Next.js App Router | Public pages, private routes and server-side validation |
| React | Interactive components |
| TypeScript | Domain contracts and compile-time checks |
| Tailwind CSS | Shared design tokens and responsive layout |
| Framer Motion | Subtle transitions with reduced-motion support |
| Lucide React | Accessible interface icons |
| Supabase | PostgreSQL, Auth and private Storage if requirements justify them |
| Vercel | Deployment platform if chosen by the client |

The frontend dependencies are installed. Backend dependencies are being added alongside their implementation.

## Application boundaries

```text
app/
  (guest)/                 Public landing and message submission
  recipient/               Private recipient access and reveal
  admin/                   Private administration
  api/                     Server-only actions or route handlers

src/
  components/              Reusable UI components
  features/
    guest/
    recipient/
    admin/
  lib/
    validation/
    supabase/
    types/
  config/

docs/
  tutorials/
```

The actual implementation can adapt this proposed structure to the existing `src/app`, `src/components` and `src/config` directories.

## Required separation

### Guest experience

- Public content.
- Validated message submission.
- Optional media with an explicit size and type policy.
- No access to private messages or recipient credentials.

### Recipient experience

- Protected access route.
- Server verification of session, reveal date and authorization.
- Signed temporary media links only after successful authorization.
- No private album information in public HTML or browser caches.

### Administration

- Authenticated and role-restricted administration.
- Archiving, restoring and deleting letters; new submissions become visible automatically after the reveal.
- Media and album management.
- Sensitive-action audit logging remains an operational improvement, not a current feature.

## Server-side data flow

1. The client validates immediate form feedback.
2. The server repeats validation and applies abuse controls.
3. The server creates or verifies an idempotent submission intention.
4. A temporary media upload is authorized only if a submission is valid.
5. The server verifies and finalizes media and message state.
6. SQL transactions and Storage operations remain separate, requiring reconciliation.
7. Only approved content is eligible for the reveal query.
8. Recipient authorization and reveal conditions are checked in the server boundary.

## Security principles

- Hidden controls and route names do not provide authorization.
- Secrets remain outside browser bundles.
- Storage and database policies use minimum privilege.
- Public routes return no private album metadata.
- Signed links are temporary credentials.
- Personal media uses private Storage and non-cached private responses.
- User text is validated and safely rendered.
- Recovery, logout, role revocation and moderation deletion require explicit policy.

## Proposed data areas

The current schema is documented in [DATABASE.md](DATABASE.md). It separates letters, media, upload intentions, rate limits and recipient password settings. The administrator uses a Supabase Auth account identified by `ADMIN_USER_ID`; the recipient has no account. The reveal date remains in application configuration.

All three migrations and the private bucket are deployed. The user reports configuring the real administrator and session secret; the local Phase 4 application has not yet been deployed and verified.

## What will be reused from the original

- Separation of public, recipient and administrative experiences.
- Server-first authorization and validation.
- Idempotent submission intentions.
- Transaction plus Storage reconciliation pattern.
- Private media and temporary signed links.
- Mobile-first and reduced-motion principles.
- Migration, security and deployment documentation.

## What will not be reused

- Original visual identity.
- Original typography and palette.
- Original photos, names and personal messages.
- Original routes or copy.
- Original passwords or environment values.
- Any assumption that the old database or Storage account belongs to this client.
