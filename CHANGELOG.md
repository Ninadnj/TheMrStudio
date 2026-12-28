# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Quality gates: Biome, Vitest (32 tests), Makefile, Claude Code hooks/skills/subagents, CI.

### Fixed
- Booking: the same time can no longer be booked twice, only start times where the whole
  90-minute visit fits are offered, and the server refuses passed or odd times and unusable
  contact data. A client whose time was just taken goes back to the time step, details kept.

### Removed
- The unused AI chat: public `POST /api/chat`, `server/gemini-chat.ts`, its schemas and the
  `@google/genai` package. The site no longer called it.

### Security
- Production dependencies: 20 known vulnerabilities (1 critical, 11 high) → 0
  (`npm audit --omit=dev`). Non-breaking fixes; express 4.22.3; drizzle-orm 0.45.4;
  nodemailer 10.5.0; zod 4.6.7 (+ drizzle-zod 0.8.3, @hookform/resolvers 5.9.2,
  zod-validation-error 5.0.0); @google/genai 1.52.0.

### Changed
- Bold editorial redesign, step 1 of 6 (`docs/specs/bold-editorial-redesign.md`): the palette
  is now sampled from the hero illustration (cream `#F2ECE4`, ink `#17191B`, brown `#976F4B`,
  sand `#DCC7AE`; dark mode is ink with cream type), display type is Bodoni Moda + Noto Serif
  Georgian (self-hosted; Instrument Serif removed), and the public site has square corners.
  New tests keep every text pairing at AA contrast, the admin's colour mirrors in step, every
  font file present, and Georgian upright.
- Bold editorial redesign, step 2 of 6: the hero is the studio's name in giant letters with
  the illustrated figure standing between them on one hairline ("M | R" on phones, "THE | MR
  Studio" from 640px); an owner-uploaded photo or video stands there in a square frame. The
  header is one row of labels. The offer moved under the hero and sets its percentage large.
- Bold editorial redesign, step 3 of 6: booking comes first. The four services are a numbered
  list directly under the hero; a row opens the booking sheet with that service chosen. The
  sheet keeps every step, field and rule and wears the new look (numbered rows, hairline date
  and time cells, underlined fields, the confirmation as an ink card). The hero's Book button
  and the old booking section at the bottom of the page are replaced by this list.
- Bold editorial redesign, step 4 of 6: services are three blocks (ink, sand, ink) with the
  starting price as a giant numeral read from the price menu, and a running line of the four
  service names above them. The service photos and seals in this section are gone.
- Bold editorial redesign, step 5 of 6: the gallery shows the photos in sharp frames over
  giant outline numerals (a strip to swipe on phones); the price list is columns of groups
  with dotted leaders and the price as a numeral. Filter, search, photo viewer and booking
  from a price row work as before.
- Bold editorial redesign, step 6 of 6: contact is an ink block with the phone number as the
  headline and the name as a running line; the phone bottom bar is a flat bar of labels with
  Book as the ink cell. The embedded Google map is gone (the address opens the map). Style
  rules and the icon file that nothing uses any more are removed.
- Home page design (mockup D, chosen by Nina): editorial hero with the name stacked large
  beside the illustration (sharp at its own size); desktop services as three tall photo
  panels with starting prices computed from the price menu.

### Performance
- Production server compresses responses (brotli/gzip) and caches hashed assets for a
  year; HTML is always revalidated. First-load JS 269 → 87 KB, CSS 123 → 22 KB.

### Accessibility
- Booking sheet: the treatment list and date rail are named groups for screen readers.
- Gallery lightbox videos are muted so phones autoplay them (controls can unmute).
- Wordmark and the admin "pending" badge have real text for screen readers.
- Admin booking cards keep their identity across the 30 s refresh (no remount).

### Fixed
- Admin (phones): the "დადასტურება" button was clipped; Confirm now has its own row.
- Services: the Aesthetics tile without a photo is a framed card with the seal as a monogram,
  not an empty box. Dark mode: the hero image no longer glares as a white block.
- Admin login, Offers "დამატება" and Gallery "დამატება" buttons had invisible labels since
  the Oct 2026 redesign (the `.bg-theme-accent` utility was deleted). Restored it, plus
  a test that every `*-theme-*` colour utility used in `client/src` is defined.

### Removed
- 28 unused shadcn/ui components and the 21 packages only they used.
- Unused Replit object-storage code (`server/objectStorage.ts`, `objectAcl.ts`) and
  `@google-cloud/storage`.

### Changed
- Codebase formatted with Biome (formatting only; see `.git-blame-ignore-revs`).
