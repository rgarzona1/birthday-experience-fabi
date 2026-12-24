# Architecture Proposal

## Evidence and adaptation

The Birthday Experience skill describes a Next.js App Router, React, TypeScript and Supabase implementation as an adaptable reference, not as a confirmed state of the new project.

The project has a Next.js frontend prototype and an independent Supabase project. Phase 3 adds server-side submission and persistence; both migrations are now applied, and synthetic end-to-end submission tests pass.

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
  admin/                   Moderation and administration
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
- Submission moderation.
- Media and album management.
- Explicit audit of sensitive actions.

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

The current schema and remaining Phase 3 work are documented in [DATABASE.md](DATABASE.md). The initial model separates:

- Profiles or roles.
- Celebration settings.
- Guest submissions.
- Submission media.
- Moderation state.
- Upload intentions.
- Reveal configuration.

The first migration and private bucket are deployed. The submission-intent migration and its functions are prepared locally but still need to be applied and verified against the new Supabase project.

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
