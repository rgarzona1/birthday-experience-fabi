# Development Log

## 2026-12-23

### Phase 1 - Discovery

- Loaded the `birthday-experience` Agent Skill.
- Attempted to load `design-taste-frontend` through the Skill resolver. It was not available to the runtime skill resolver, so the project-local copy was inspected directly.
- Inventoried the workspace.
- Found no Next.js application, package manifest or source directory.
- Found 10 image references in `references/`.
- Visually inspected every image.
- Measured all reference image dimensions.
- Created the visual reference analysis.
- Created the project overview and architecture proposal.

### Phase 1 status

Visual discovery and the technical proposal are complete. The analysis was approved before initialization.

### Next checkpoint

Initialization completed:

- Verified Node.js `v22.16.0` and npm `10.9.2`.
- Verified that Next.js 16.5.3 can be scaffolded.
- Scaffolding inside the existing workspace was rejected because it would conflict with `.agents/` and `references/`.
- Created a temporary separate scaffold and merged only the generated application files.
- Kept the new project independent from the previous experience.
- Prepared `.env.example` with variable names only and no secret values.

Frontend implementation remains pending approval.

### Verification

- The production build completed successfully.
- The initial lint command scanned the project-local `.agents/` Skill and reported unrelated assets, so lint exclusions were added for `.agents/`, `references/` and `docs/`.
- ESLint was corrected to `^9.39.5` for compatibility with `eslint-config-next@16.5.3`.
- Turbopack was configured with the workspace root to avoid an unrelated parent lockfile warning.

### Phase 2 - Frontend

- Added 22 as the confirmed age and centralized it in `src/config/birthday.ts`.
- Set the test reveal value to `2026-12-23T00:00:00-06:00` for the `America/El_Salvador` timezone.
- Created the landing page and the `/felicitaciones`, `/privado` and `/album` routes.
- Integrated `tarjeta-hbd.png` as the dominant 2:3 principal visual.
- Implemented a local wishes success state, a test private-access state and a static album preview.
- Added the burgundy, blue-gray, warm-stone and warm-paper design system.
- Installed `framer-motion` and `lucide-react`.
- Verified lint and production build.
- Verified all four routes returned HTTP 200.
- Reviewed the landing page in a desktop browser and at 390 x 844 px.
- Tested private access with a placeholder password and confirmed navigation to `/album`.
- Tested the wishes form and confirmed the local success state.

### Visual corrections after mockup review

- Replaced the original hero copy with the exact mural phrase:
  "Older, Wiser & Hotter than ever".
- Switched interface and body typography to Helvetica/Arial fallbacks.
- Removed the "edición" concept from interface copy and routes where it was not present in supplied assets.
- Kept calligraphic/script treatment for Fabiola and the supplied card.
- Added two copies of `balloon.jpeg` in the hero to form 22.
- Added a `For the love of nostalgia` section.
- Reworked the toast section as "Un brindis por Fabi" and "Cheers por una nueva etapa".
- Used `stickers2.png` for celebration and wine-glass artwork.
- Reviewed full-page desktop and 390 px mobile screenshots.

### Final sticker and mockup corrections

- Replaced the original hero label with `Faby turns twenty two!`.
- Applied calligraphy to `Older`, `Wiser` and `& Hotter`; kept `than ever` in Helvetica.
- Added a transparent Schnauzer sticker positioned as a hat above `tarjeta-hbd.png`.
- Added transparent balloon, confetti, star and sticker decorations around the principal card.
- Converted the sticker sheets to transparent PNG assets.
- Reworked nostalgia as a single stone/postcard composition with the text beside the heading.
- Replaced the toast area with `Cheers` in calligraphy and `por una nueva etapa` in Helvetica.
- Put both wine glasses inside the cheers block.
- Removed the landing album and next-stage sections and all visible emoji.

### Phase 2 - Prototype review

- Continued refining the landing with the updated card, wine artwork, individual stickers, the 22 balloons inside the nostalgia postcard and a brief palette-colored confetti animation.
- Clarified that the form does not send or store data, the private screen does not validate credentials or date, and the album is an unprotected preview containing examples.
- Replaced the Framer Motion card entrance with a CSS animation gated by the reduced-motion preference from the first render.
- Updated the Phase 2 tutorial to describe the current implementation and its limitations.
- Backend, real authentication and protected media remain pending later phases.

### Phase 2 - Letter form reference

- Adapted the letter form to the supplied reference while preserving Faby's palette and typography.
- Added an optional relationship field, a 2,000-character message and a local preview for up to five selected photos or videos.
- Added an editable preview dialog and explicit notices that no content is sent or saved. Server-side validation, upload limits and storage remain future work.

### Phase 3 - Requirements confirmed

- A new Supabase project is needed; the project already connected to the tooling was not selected and has not been modified.
- Confirmed the media limits from the reference: five files, 15 MB per photo, 50 MB and 60 seconds per video, and 100 MB total per letter.
- Confirmed that submitted letters and media are retained until manually deleted.
- Recorded the planned database and security boundaries. No backend, migrations, storage configuration or real submission has been implemented yet.

### Phase 3 - Database foundation

- Confirmed the MCP connection points to project `zppvoxyqvdaeqmfwepww`; inspected its initially empty public schema, migration history and buckets.
- Applied `supabase/migrations/20261224165635_create_letters.sql` and verified RLS, role privileges, validation constraints and the default pending status. Test inserts were rolled back; both tables remain empty.
- Added browser feedback for the agreed decimal-megabyte file sizes, total size and video duration. Browser validation does not replace server verification.
- Created the private `letter-media` bucket through the Storage API and checked its settings. `.env.local` is configured locally and is ignored by Git; no key values are included in this log.
- At this checkpoint, real submissions and server-side media checks were still pending.

### Phase 3 - Submission implementation (initial checkpoint)

- Installed `@supabase/supabase-js`, `zod`, `file-type` and `mediainfo.js`.
- Added bounded, same-origin API endpoints for idempotent upload intents and submission finalization. The browser uploads directly with signed Storage tokens; the server verifies file signatures, actual sizes, total size and video duration before recording the letter as pending.
- Added a database-backed submission rate limit, per-intent verification-attempt cap, and a scheduled expired-upload cleanup route protected by `CRON_SECRET`.
- Confirmed `.env.local` has the expected project URL and required keys without printing their values; confirmed it is ignored by Git.
- Verified videos of 60 seconds and 61 seconds with the MediaInfo WASM parser.
- `npm run lint` and `npm run build` pass.
- At this checkpoint, applying the second migration was blocked because the MCP required authentication. This was resolved in the follow-up below; no remote change or real submission test had succeeded yet.

### Phase 3 - Migration and integration verification

- Reauthenticated the `supabase-fabi` MCP connection and confirmed its project URL exactly matches `https://zppvoxyqvdaeqmfwepww.supabase.co`.
- Applied the submission-intent migration remotely as version `20261224191541` (`add_letter_submission_intents`) and renamed the local migration file to match the remote version and migration name.
- Verified both migrations, all four tables, RLS on the submission tables, no `anon`/`authenticated` table access, service-role-only execution for the three security-definer functions, and the private bucket's configured media limits.
- Completed synthetic no-media and signed-PNG submissions, verified idempotent retry behavior, then removed the two test letters, media object, submission intents and synthetic rate-limit row. Confirmed all four tables are empty afterward.
- Confirmed the cleanup endpoint rejects an unauthenticated request with HTTP 503 because `CRON_SECRET` is not configured locally. The secret still needs to be configured in the deployment environment; deployed cron execution and recipient/admin access remain unverified.
- The current local `.env.local` now contains a `CRON_SECRET` and remains ignored by Git. An unauthenticated request returns HTTP 401; an authenticated local cleanup returned HTTP 200 with zero intents and objects removed. The Vercel CLI is unavailable and no Vercel project is linked here, so production environment configuration remains pending.

### Phase 3 - Production deployment check

- Pushed the existing Phase 1 and 2 commits and the Phase 3 implementation to GitHub. After the user redeployed in Vercel, the production landing page and `/felicitaciones` returned HTTP 200.
- The production intent endpoint rejected an invalid request with HTTP 400, and the cleanup endpoint rejected an unauthenticated request with HTTP 401.
- A synthetic production submission without media completed successfully and was verified as pending moderation. Its exact test intent and letter were deleted, and their absence was verified afterward.
- The user reports configuring `CRON_SECRET` in Vercel. Automatic cron execution and production media uploads remain unverified; recipient and admin access remain prototypes.

### Phase 3 - Production media verification

- Submitted a synthetic PNG from the production form in a browser. The signed upload and finalization returned HTTP 200 and the letter was pending moderation; the test letter, intent, metadata and object were removed and their cleanup verified.
- Submitted a synthetic one-second MP4 to the production API and verified its recorded duration and pending status. A synthetic 61-second MP4 was rejected with HTTP 400. Both test objects and associated records were removed and cleanup verified.
- A production cron request with an incorrect bearer returned HTTP 401. Automatic execution remains unverified; the configured schedule is `0 0 * * *` in UTC. No Vercel CLI or authenticated dashboard is available in this environment.

### Phase 4 - Private access implementation and verification

- Confirmed the product decision: no manual approval; new letters become eligible for the album automatically after the reveal. Administrators may archive, restore and delete.
- Applied private-access migration `20261224211300` to the confirmed project. Verified RLS, public-role restrictions, service-role-only function execution and the `approved` default. The older production UI can still describe manual review until the application is deployed.
- Implemented local Supabase Auth administrator login, encrypted sessions, recipient password access and rotation, rate-limited logins, paginated private album, signed media and retryable deletion.
- With temporary synthetic accounts and content, verified rejected and successful logins, authorized listing, automatic approval, signed media, archive/restore, password rotation and a deletion retry from `deleting`. Checked same-origin rejection and `no-store`; all synthetic accounts, rows and objects were removed and their absence verified.
- Checked authenticated admin and album rendering at 375 and 1440 px with keyboard focus and no horizontal overflow. A real Storage failure, the pre-reveal state and production Phase 4 deployment were not tested.
- Supabase advisor reported intentional RLS-without-public-policy notices and disabled leaked-password protection. The real administrator, Vercel variables, deployment, production verification and scheduled cron check remain pending.
- On December 25, the user confirmed that the administrator account and both Phase 4 Production variables had been configured; successful production authentication and cron execution still require verification.

### Phase 4 - Production deployment

- Pushed application commit `c2fd5a1`; Vercel reported a successful deployment and the Supabase Preview check passed.
- The public pages and admin login returned HTTP 200; both private letter APIs returned HTTP 401 without a session and `no-store`. An incorrect admin login returned 401, a cross-origin login returned 403, and the cron rejected an unauthenticated request with 401.
- The user confirmed signing into the administrator panel, setting the recipient password and opening the album in production. The password setting's existence was independently confirmed without reading its value.
- The user reported successfully testing archive, restore and deletion manually in production. The user also reported the cron as active with a next run scheduled; this does not establish that an automatic run succeeded. An actual Storage failure remains unverified.
