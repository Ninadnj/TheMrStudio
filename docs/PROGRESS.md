# Progress

> Updated by the `handoff` skill. The SessionStart hook prints this file into every session.

## Current goal
None in flight. The bold editorial redesign is live since 2026-12-17; the next work is
whatever Nina picks from "Open for Nina" or "Next".

## Done
- 2026-12-17 Bold editorial redesign of the public site deployed: PR #9 merged (main
  24c3344), Recipe A in docs/DEPLOY.md; rollback tag `rollback-a44c438` on the droplet (the
  older `rollback-63b72cb` is still there). Spec `docs/specs/bold-editorial-redesign.md`,
  six milestones: tokens and fonts; hero with the cut-out figure; numbered booking list and
  restyled sheet; three service blocks and marquee; gallery and price list; contact block
  and flat phone bottom bar. Checked live: home 200, `/api/bookings` 401, assets with brotli
  and immutable caching, HTML `no-cache`, 4 price groups / 28 items, new design at phone and
  desktop width, the booking sheet opens with the four categories.
  Mockup: https://claude.ai/artifact/Cd6dYytiMRBggT3YUzgBSZ (private canvas).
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
Nothing.

## Open for Nina (after the 2026-12-17 deploy)
- Labels that went live without her wording: "Nail & Laser", "Studio", "1/3", "₾ · from",
  "Choose a service" / "აირჩიეთ სერვისი". Confirm or replace.
- Changed on purpose, say if unwanted: service photos/seals in the services section are
  gone; the bottom bar has labels only, no icons; the generic Book buttons in the hero and
  old booking section are replaced by the numbered list, the header Book button and the
  bottom-bar Book cell.
- Confirmed by Nina 2026-12-17: contact stays without the embedded Google map (the address
  links to the map).
- Not checked: a test booking on the live site (it emails the owner; the booking logic did
  not change and a full test booking passed locally), reduced motion in a browser, a real
  video in the hero frame, a real phone.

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
- Service worker: registration failed in the Claude app's browser pane on the live site
  ("An unknown error occurred when fetching the script"). `sw.js` itself returns 200 and did
  not change in the redesign. Not checked in a normal browser.
- Tidy-ups left from the redesign: the booking sheet's new look is an override block after
  the older sheet rules in `index.css` (same result on screen); `mapEmbedUrl` in
  `client/src/lib/studio.ts` is no longer used by the UI but still has a test.
- Admin: the page CSP (`server/index.ts`) blocks a `blob:` web worker (likely the image
  uploader's), logged on admin load. Pre-existing; check uploads still make thumbnails.

## Open questions
- Should the AI chat come back? If yes, it needs evals, a rate limit and a current prompt.
