# Spec: Bold editorial redesign of the public site

- Status: approved (Nina, 2026-12-16: all four decisions as recommended, font download OK)
- Owner: Nina · Date: 2026-12-16
- Mockup (private canvas): https://claude.ai/artifact/Cd6dYytiMRBggT3YUzgBSZ — frames
  "Phone · editorial" and "Desktop · editorial"
- Reference Nina chose: https://www.awwwards.com/inspiration/editorial-nueno-digital-fashion-brand

## Goal
The public page looks like the approved mockup: the studio's illustrated figure standing
between giant serif letters, colours taken from that illustration, booking offered first,
and motion throughout. A client can still do everything she can do today (browse services,
prices and gallery, request a booking in KA or EN, light or dark).

## Non-goals
- No change to API routes, the database, validation, booking rules, emails or the admin's
  data. This is visual and front-end structure only.
- The admin is not redesigned. It only picks up the new colours and text fonts.
- Not in this spec (later, separate specs): confirmation/cancellation emails, `og-image.png`
  and the app icons, which still show the old look.
- No new npm packages, services or frameworks.
- No new marketing copy. Only facts and the brand name; any new label is listed below for
  Nina to approve.

## Decisions for Nina (my recommendation first)
| # | Decision | Recommended | Alternative |
|---|---|---|---|
| D1 | How booking works on the page | Keep today's booking sheet and all its logic. Right under the hero, the numbered list (მანიკური, პედიკური, ლაზერი, კოსმეტოლოგია) opens the sheet with that service already chosen. The sheet is restyled. | Rebuild booking inline on the page as in the mockup. Rewrites the 1,854-line `BookingForm.tsx`; highest risk for the one thing that must not break. |
| D2 | Dark mode | Keep the light/dark switch. Dark = the jacket's black as the page, cream type, the same brown/camel accents. | Remove dark mode (the mockup is light only). |
| D3 | New fonts | Add Bodoni Moda (Latin letters and numerals) and Noto Serif Georgian (Georgian headings) as self-hosted files in `client/public/fonts`. Both are free (SIL Open Font License). I need Nina's OK to download the files from Google Fonts. Instrument Serif is removed. | Keep Instrument Serif. The giant thin-and-thick letters of the mockup are then not possible. |
| D4 | When the owner uploads her own hero photo or video | The cut-out figure is used only for the default illustration. An uploaded photo or video sits in a sharp-cornered frame between the letters. | Always show the illustration and ignore uploads (removes an admin feature; not recommended). |

## Acceptance criteria
- [ ] AC1 (colours): Given either theme, when any public section renders, then it uses only
  the new tokens (light: page `#F2ECE4`, ink `#17191B`, accent `#976F4B`, sand `#DCC7AE`;
  dark: derived from the same illustration), and every text/background pair used for text
  meets WCAG AA (≥ 4.5:1, large display ≥ 3:1).
- [ ] AC2 (fonts): Given the site loads, then every font file named in `index.css` exists in
  `client/public/fonts`, nothing is fetched from a third-party font host, and Georgian text
  is never italic.
- [ ] AC3 (hero): Given no uploaded hero media, then the cut-out figure stands between the
  letters ("M | R" on phones, "THE | MR Studio" on desktop) and figure and letters end on
  one hairline. Given uploaded media, then it shows in a frame between the letters (D4).
- [ ] AC4 (offer): Given an active offer whose message contains a percentage, then the page
  shows the message with that number set large; given no percentage, the message alone;
  given no active offer, nothing.
- [ ] AC5 (booking first): Given the home page, when a client taps a service row under the
  hero, then the existing booking sheet opens with that category chosen, and a request can
  be completed exactly as today (same fields, same validation, email confirmation wording).
- [ ] AC6 (services): Given the price menu, then each of the three service blocks shows its
  lowest price as a large numeral ("5 ₾-დან") and its treatment count, read from
  `/api/price-menu`; the middle block uses the sand colour.
- [ ] AC7 (gallery, prices, contact): Given the owner's gallery photos, price groups and
  studio info, then gallery, price list and contact show the same data as today in the new
  look; the price list still opens booking for a chosen treatment.
- [ ] AC8 (motion): Given normal motion, then letters and figure rise on load, the figure
  sinks behind the line on scroll, headings slide in, service blocks stack on phones, and
  the marquee lines run. Given `prefers-reduced-motion`, then nothing moves and nothing is
  hidden.
- [ ] AC9 (layouts): Given 375 px and 1280 px, KA and EN, light and dark, then no horizontal
  scroll, no clipped Georgian words, no console errors, and the phone bottom bar is still
  the only floating element.
- [ ] AC10 (admin still works): Given the admin, then every button and field is visible and
  readable with the new tokens (the existing `themeUtilities` test stays green).
- [ ] AC11 (guidelines): `design_guidelines.md` describes the new look (colours, fonts, shape,
  motion, components) and matches `client/src/index.css`.
- [ ] AC12 (speed): Given the production build, then the first view makes no more font
  requests than today plus the two display fonts, and the hero image is still preloaded.

## Design sketch
Files touched (front-end only):
- `client/src/index.css`: new colour tokens for `:root` and `.dark`, shadcn HSL mirrors,
  `@font-face` for the two display fonts, radius scale set to 0 for the public site
  (admin keeps its own), new section styles; old section styles deleted as each section moves.
- `client/public/fonts`: + Bodoni Moda (roman, italic), Noto Serif Georgian;
  − Instrument Serif. `client/index.html`: preload list and `theme-color`.
- `client/public/images`: + the cut-out figure (WebP with transparency, made from the
  existing illustration).
- Components restyled, data hooks unchanged: `Header`, `Hero`, `SpecialOfferBanner`,
  `BookingSection` (becomes the numbered list under the hero), `Services`, `Gallery`,
  `PriceList`, `Footer`, `MobileBottomNav`, `Wordmark`, and the markup/classes of
  `BookingForm` (no logic change).
- New pure helpers in `client/src/lib` (tested): `heroLayout(customMedia)` →
  `"cutout" | "frame" | "video"`, `offerPercent(message)` → number or null.
- `design_guidelines.md` rewritten in the same change as the tokens.

Milestones (each one verified before the next; one commit each on `design/bold-editorial`):
1. Tokens, fonts, guidelines: the whole site changes colour and type; admin still works.
2. Hero, header row, offer line.
3. Booking list under the hero + restyled booking sheet.
4. Services blocks + marquee.
5. Gallery + price list.
6. Contact/footer, bottom bar, removal of unused old CSS, `make check`.
Nothing is deployed by me. Nina deploys with `/deploy-mr-studio` when she is happy.

## UI plan
- Screens: the public home page (all sections) and the booking sheet. Phone 375 px and
  desktop 1280 px, KA and EN, light and dark, reduced motion.
- Copy: existing `t(ka, en)` strings are reused. New or changed labels for Nina to approve:
  - "Nail & Laser" (top-left label; taken from the studio's logo)
  - "Studio" (small label under the hero)
  - "01 / 03" style counters and "{n} პროცედურა / {n} treatments" (numbers from the menu)
  - No slogans, no intro sentences.
- The owner still edits in the admin: hero media, offers, gallery, prices, studio info.
  Nothing new to edit.

## Test plan
| AC | Test (file::name) | Type |
|---|---|---|
| AC1 | tests/unit/themeTokens.test.ts::"light and dark tokens meet AA for every text pair" | unit |
| AC1, AC10 | tests/unit/themeUtilities.test.ts::"every theme utility used in client/src is defined in index.css" (existing) | unit |
| AC2 | tests/unit/fonts.test.ts::"every font file in index.css exists" · "no third-party font host in client/" · "Georgian display rule is never italic" | unit |
| AC3 | tests/unit/heroLayout.test.ts::"default art is a cutout" · "uploaded photo is framed" · "uploaded video is video" | unit |
| AC4 | tests/unit/offerPercent.test.ts::"finds 30 in a Georgian message" · "returns null without a percentage" · "ignores other numbers" | unit |
| AC6 | tests/unit/serviceMenu.test.ts::serviceStats (existing; extended for empty and Georgian group names) | unit |
| AC5, AC7, AC8, AC9, AC12 | Browser check at 375/1280, KA/EN, light/dark, reduced motion, with screenshots and measured values pasted in the milestone report | manual |
| AC11 | Read-through of `design_guidelines.md` against `index.css` in milestone 1 | manual |

Every AC has at least one row. Gaps: AC5, AC7, AC8, AC9, AC11 and AC12 have no automated
test; they are checked in the browser and reported with evidence. (The repo has no browser
test runner and this spec does not add one.)

## Eval plan (LLM features only)
Not applicable: no LLM is involved.

## Risks
| Risk | Likelihood | Mitigation |
|---|---|---|
| Booking breaks while its screen is restyled | Medium | D1: logic untouched, only classes/markup; milestone 3 ends with a full test booking in KA and EN against in-memory data (`make dev` without `DATABASE_URL`). |
| Admin buttons become invisible after token changes (happened in Oct 2026) | Medium | `themeUtilities` test + new contrast test; open every admin tab in milestone 1. |
| An owner-uploaded hero photo looks wrong in the new hero | Medium | D4 frame layout, tested with a portrait, a landscape and a video. |
| Long Georgian words clip in giant type | Medium | Georgian headings use Noto Serif Georgian at a smaller scale than Latin; checked at 375 px for every heading. |
| Two more font files slow the first view | Low | Variable fonts, Latin/Georgian subsets only, `font-display: swap`, preload only the hero font; measure before/after. |
| Scroll-driven motion unsupported in some browsers | Low | It is an addition only: without it everything is visible and static. |
| Data, privacy, auth | None expected | No server, schema or route change; no `db:push`. |
| Deploy | — | Manual, by Nina only, per `docs/DEPLOY.md`; after `make check` is green. |
