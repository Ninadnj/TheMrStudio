# Progress

> Updated by the `handoff` skill. The SessionStart hook prints this file into every session.

## Current goal
Build the bold editorial redesign milestone by milestone (see "In progress"). Nothing is
deployed until Nina runs `/deploy-mr-studio`.

## Done
- 2026-11-26 Deployed PRs #1–#7 (main a44c438) with Recipe A in docs/DEPLOY.md
  (image built locally); rollback tag `rollback-63b72cb` on the droplet.
- 2026-11-26 Home page redesign (mockup D): editorial hero + service panels with starting
  prices. Mockups: https://claude.ai/artifact/JTczvwJSxMeZM9mcm74x6W (private canvas).
- 2026-11-26 Accessibility: all 39 lint errors cleared, LEGACY DEBT list deleted. Fixes:
  lightbox video muted (autoplay on phones), named groups in the booking sheet, wordmark and
  admin badge readable by screen readers, admin booking cards no longer remount every 30 s,
  admin Confirm button no longer clipped on phones. 28 unused shadcn components and 21 unused
  packages removed. Intentional exceptions are one-line `biome-ignore`s with reasons.
- 2026-11-26 Speed: the app compresses (JS 269→87 KB, CSS 123→22 KB) and caches hashed
  assets for a year; no Caddy edit needed. Measured locally on the production build:
  first paint 120 ms, largest paint (hero image) 140 ms, layout shift 0.
- 2026-10-03 Redesign + Georgian admin deployed (906d63a), booking note hotfix (63b72cb).
- 2026-11-26 Admin buttons visible again (login, Offers add, Gallery add): the redesign
  had removed `.bg-theme-accent`; a test now checks every `*-theme-*` utility exists.
- 2026-11-26 Dependencies: 20 production vulnerabilities → 0 (branch fix/vulnerable-deps),
  zod 4 migration with tests guarding the Georgian validation messages, storage tested on
  real Postgres (PGlite).
- 2026-11-26 Biome + Vitest, codebase formatted (647b134), Claude Code hooks/skills/agents,
  CI, docs. 32 unit tests; lint debt scoped per file in `biome.jsonc`.

## In progress
- Bold editorial redesign of the public site, spec `docs/specs/bold-editorial-redesign.md`
  (approved by Nina 2026-12-16), branch `design/bold-editorial`, six milestones:
  1. Tokens, fonts, guidelines: **done** (palette from the hero illustration, Bodoni Moda +
     Noto Serif Georgian, square corners; admin checked in light and dark).
  2. Hero, header row, offer line: **done** (cut-out figure between the letters; uploaded
     photo/video in a frame; offer percentage set large; checked 375/1024/1280, KA/EN, light/dark).
     Not checked: a real video file in the hero frame, and reduced motion in a browser.
  3. Booking list under the hero + restyled booking sheet: **done** (full test booking on the
     in-memory server at 375px in Georgian: POST /api/bookings 201, validation messages and
     confirmation card shown; sheet also opened at 1280px, English, dark). The booking sheet's
     new look is an override block in `index.css`; the superseded older rules go in step 6.
  4. Services blocks + marquee: **done** (numerals 5 / 10 / 100 read from the in-memory price
     menu; phone stacking and desktop columns checked, light and dark, KA and EN; a block
     scrolls to its price group).
  5. Gallery + price list: **done** (7 in-memory photos; filter, lightbox next/close, search,
     empty search message, a price row opens booking with that treatment ticked; 375 and
     1280px, light and dark).
  6. Contact/footer, bottom bar, old CSS removal, `make check`: **done** (whole page swept at
     375 and 1280px, KA and EN, light and dark: no horizontal scroll, no console errors).
  All six milestones are committed on the branch. Nothing is pushed or deployed.
  Open for Nina: look at the branch locally (`make dev`), confirm the small labels
  ("Nail & Laser", "Studio", "1/3", "₾ · from", "Choose a service"), then `/ship` and
  `/deploy-mr-studio` when happy.
  Not checked: reduced motion in a browser, a real video in the hero frame, a real phone.
  Confirmed by Nina 2026-12-17: contact stays without the embedded Google map (the address
  links to the map).
  Changed on purpose, say if unwanted: service photos/seals in the services section are gone; the bottom bar has
  labels only, no icons; the generic Book buttons in the hero and old booking section are
  replaced by the numbered list, the header Book button and the bottom-bar Book cell.
  Left as is: the booking sheet's new look is an override block after the older sheet rules
  in `index.css` (same result on screen; merging the two is a tidy-up, not a fix).
  Mockup: https://claude.ai/artifact/Cd6dYytiMRBggT3YUzgBSZ (private canvas).
  Local admin check needs `ADMIN_PASSWORD` in the environment (in-memory server has no admin otherwise).

## Blocked (needs the owner / Nina)
- Gallery photos without the watermark band (the nails panel and gallery show it).
- A cosmetology photo: the Aesthetics tile/panel fills automatically once a gallery image
  with category კოსმეტოლოგია exists (Admin → გალერეა).
- Opening hours, booking confirmation time (`client/src/lib/studioFacts.ts`), per-treatment
  durations: no data yet.
- Address says Vepkhistkaosani 22/24 but the map pin query is 20/22. Which is right?

## Next (candidates, highest value first)
1. Security/cost: `POST /api/chat` is public and calls Gemini, but the site no longer uses
   it, its prompt has a stale address and services, and it calls the experimental
   model `gemini-2.0-flash-exp`. Remove it (or rate-limit and update it).
2. Production image runs Node 20, end-of-life since April 2026: move the Dockerfile to Node 22.
3. Tests for the booking flow (server route validation, offer expiry in UTC+4).

## Found, not fixed
- Admin: the page CSP (`server/index.ts`) blocks a `blob:` web worker (likely the image
  uploader's), logged on admin load. Pre-existing; check uploads still make thumbnails.

## Open questions
- Should the AI chat come back? If yes, it needs evals, a rate limit and a current prompt.
