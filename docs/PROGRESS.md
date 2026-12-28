# Progress

> Updated by the `handoff` skill. The SessionStart hook prints this file into every session.

## Current goal
None in flight. The booking fix is live since 2026-12-28; the next work is
whatever Nina picks from "Open for Nina" or "Next".

## Done
- 2026-12-28 Booking fix and chat removal deployed: PR #11 merged (main 512be1f), Recipe A in
  docs/DEPLOY.md; rollback tag `rollback-24c3344` on the droplet (`rollback-a44c438` and
  `rollback-63b72cb` are still there). Checked live with reads only: home and admin login 200,
  `/api/bookings` 401, assets with brotli and immutable caching, an impossible date gets 400,
  free times follow the nail and laser calendars, the booking sheet opens on a phone width.
  No test booking on live (it emails the owner).
- 2026-12-28 Booking times fixed (no database change). A time is
  given to one client only (409 for the second), only times where 90 minutes fit are offered,
  passed times, odd times and unusable contact data are refused, and a day off that began
  the day before in Google Calendar blocks the day. A client's own retry returns the booking
  already saved, without a second email to the owner. Rules in `shared/booking.ts`, server side
  in `server/availability.ts`, tests in `tests/integration/routes.test.ts`.
- 2026-12-28 Unused AI chat removed: `POST /api/chat`, `server/gemini-chat.ts`, its schemas, `@google/genai`.
  `tests/integration/routes.test.ts` checks the address is gone (on live the catch-all
  answers it with the home page and status 200, not 404). The Gemini key on the
  server has no use any more; Nina can delete it.
- 2026-12-28 Booking checked end to end on a local server, and the live free times read with
  GET requests only. Works: a request reaches the admin, blocks 90 minutes for that
  specialist (and anyone sharing the same Google Calendar), frees on reject, delete and move; live reads the nail and laser Google
  Calendars.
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

## Open for Nina
- Wording of the new message when a time was just taken: "ეს დრო აღარ არის თავისუფალი.
  გთხოვთ აირჩიოთ სხვა დრო." / "That time is no longer free. Please choose another time."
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
1. Visit length per service instead of 90 minutes for all (`VISIT_MINUTES`), once the owner
   gives the lengths.
2. Production image runs Node 20, end-of-life since April 2026: move the Dockerfile to Node 22.

## Found, not fixed
- If Google Calendar cannot be read, `getCalendarBusySlots` returns "nothing busy": times that
  are busy only there show as free, and only the server log knows.
- Check with the owner that all three Google Calendars are shared with the service account
  (`/api/admin/calendar-diagnostic`, opened while logged in to the admin).
- Admin: moving a request or changing its length does not check for overlaps (the owner
  decides). Existing double bookings are not cleaned up.
- The booking sheet uses the phone's clock to hide passed times. A client abroad can open on
  today with "fully booked" after closing time in Tbilisi; the server still refuses correctly.
- Service worker: registration failed in the Claude app's browser pane on the live site
  ("An unknown error occurred when fetching the script"). `sw.js` itself returns 200 and did
  not change in the redesign. Not checked in a normal browser.
- Tidy-ups left from the redesign: the booking sheet's new look is an override block after
  the older sheet rules in `index.css` (same result on screen); `mapEmbedUrl` in
  `client/src/lib/studio.ts` is no longer used by the UI but still has a test.
- Admin: the page CSP (`server/index.ts`) blocks a `blob:` web worker (likely the image
  uploader's), logged on admin load. Pre-existing; check uploads still make thumbnails.

## Open questions
- How long is a visit per service? Every request counts as 90 minutes today.
- Is the studio open on 1 and 2 January, and on Sundays? The site offers those days.
