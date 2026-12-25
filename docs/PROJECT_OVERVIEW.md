# Project Overview

## Purpose

This project is a personalized birthday experience for Fabiola. It reuses the technical architecture and lessons of the original Birthday Experience while keeping a completely independent identity, data set and visual direction.

The public project consists of three separate experiences:

1. Guest experience: discover the celebration and submit a private birthday message with optional media.
2. Private recipient experience: verify authorized access and reveal the approved album after the configured reveal conditions are met.
3. Administration: archive, restore or delete submissions and control protected access.

New submissions are eligible for the album automatically after the reveal; there is no manual approval step.

## Scope at the end of Phase 1

- Visual references have been inventoried and analyzed.
- The visual direction and principal asset are documented.
- The reusable technical architecture is identified.
- A Next.js/React/TypeScript implementation will remain a proposed stack, pending environment and dependency verification.
- Supabase is an adaptable backend option, not an assumption about required infrastructure.
- Backend services, authentication, database tables and credentials are not configured in Phase 1.

## Requirements pending client confirmation

- Guest form fields and media limits.
- Moderation workflow.
- Private recipient authentication and recovery policy.
- Retention and deletion rules.
- Real traffic and hosting budget.
- Domain and deployment date.

No passwords or secrets are stored in project documentation.

## Current implementation

The deployed application accepts and stores private submissions. The configured age is 22 and the test reveal date remains December 23, 2026 in `America/El_Salvador`. The private-access and administrator implementation has passed synthetic local tests but is not yet deployed. Its database migration is applied: new submissions are approved automatically, even though the deployed site can still describe manual review.

The user reports configuring the real administrator and Vercel environment; production deployment and verification remain pending. See [Tutorial 04](tutorials/04-authentication-and-security.md).

## Success criteria

- The supplied `tarjeta-hbd.png` is the only principal card graphic.
- The implementation follows the burgundy, blue-gray and warm-stone visual direction.
- Mobile and desktop layouts preserve the card's 2:3 ratio.
- Guest, recipient and administration responsibilities remain separated.
- Public routes never expose private album data.
- Tutorials and architecture documentation explain real implementation decisions.
