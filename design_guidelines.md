# THE MR Studio — Design Guidelines

The single source of truth for how the public site looks, reads and moves.
Tokens live in `client/src/index.css`; this document explains them. If code and
this file disagree, fix one of them in the same change.

---

## 1. Principles

**Bold, editorial, exact.** A fashion-magazine page: giant thin-and-thick serif letters,
the studio's illustrated figure standing between them, tiny spaced labels, hairlines.
Reference chosen by Nina: the "Nueno" editorial on Awwwards. Spec and status:
`docs/specs/bold-editorial-redesign.md`.

1. **Instant.** Nothing blocks the first impression. No preloader, no scroll lock,
   no layout shift.
2. **The figure sets the palette.** Every colour is sampled from the hero illustration.
   No colour enters the UI that is not in it.
3. **Type is the image.** Display letters and numerals are set very large; prices are
   read as numerals first. Labels are tiny, spaced and quiet.
4. **One primary action colour.** Ink in light mode, cream in dark mode.
5. **Hairlines and square corners.** Sections are separated by 1px lines and by flat
   blocks of ink or sand. Nothing is rounded except true dots.
6. **Georgian first.** Every layout is designed with Georgian copy, then checked in
   English. Georgian words are long; nothing may break or clip.
7. **Booking first.** The way to book is the first thing under the hero.

---

## 2. Colour

Defined as CSS custom properties on `:root` (light) and `.dark` (dark) in
`client/src/index.css`. Components use the tokens, never raw hex. Each value is sampled
from the hero illustration (`client/public/images/hero-1024.webp`).

| Token | Light | Dark | Sampled from · role |
|---|---|---|---|
| `--theme-bg` | `#F2ECE4` | `#17191B` | Illustration ground / jacket · page ground |
| `--theme-surface` | `#F8F5EF` | `#1F2124` | Shirt white · sheets, inputs, raised areas |
| `--theme-surface-muted` | `#E7DFD3` | `#292B2E` | Quiet fills, image placeholders |
| `--theme-text` | `#17191B` | `#F2ECE4` | Jacket black · text and strong hairlines |
| `--theme-muted1` | `#655E56` | `#CBC4B8` | Secondary text (AA on bg, surface and muted) |
| `--theme-muted2` | `#A39A8E` | `#8D877E` | Placeholders, disabled, decoration only |
| `--theme-line` | `#D8CEC0` | `#3A3C40` | Soft 1px borders (inputs, sheets) |
| `--theme-accent` | `#17191B` | `#F2ECE4` | The one primary action colour |
| `--theme-accent-hover` | `#2A2C2F` | `#FFFAF3` | Hover/pressed primary |
| `--theme-on-accent` | `#F2ECE4` | `#17191B` | Text on primary |
| `--theme-gold` | `#976F4B` | `#DBAD7A` | Lapel brown / face camel · the accent dot, numerals at large size |
| `--theme-gold-text` | `#7A5837` | `#DBAD7A` | The accent when it is text (AA ≥ 4.5:1) |
| `--theme-sand` | `#DCC7AE` | `#DCC7AE` | Coat · the one coloured block (middle service) |
| `--theme-on-sand` | `#17191B` | `#17191B` | Text on sand, in both themes |
| `--theme-champagne` | `#DCC7AE` | `#DCC7AE` | Selection washes (same sand) |
| `--theme-camel` | `#DBAD7A` | `#DBAD7A` | Face · the accent on ink blocks |
| `--theme-danger` | `#A4462A` | `#F2A07B` | Validation and errors |

Rules
- The token names `--theme-gold*` are kept from the earlier design so nothing else has to
  be renamed; they now hold the brown/camel accent. It is a dot and a hairline, never a fill.
- Ink blocks (services 01 and 03, contact, the booking confirmation) use `--theme-text` as
  ground and `--theme-bg` as type in light mode; in dark mode they stay ink with a
  hairline, so the page never inverts to a cream block.
- Selection = an ink fill with page-colour type (rows, dates, times). Quiet states (the
  specialist line, the calendar button on hover) use a sand wash. Never grey.
- `.ink-block` re-declares the theme tokens with the dark values, so anything placed inside
  an ink block reads correctly without its own colour rules.
- Disabled = `--theme-muted2` text with a strike-through or dashed border, never a faded primary.
- Overlays (sheet, lightbox) dim the page with ink at 40%, plus a 6px blur.
- shadcn HSL variables (`--background`, `--primary`, …) mirror these values so the admin
  dashboard inherits the palette. Change both together: `tests/unit/themeTokens.test.ts`
  fails if they drift, and it checks every text pairing for AA contrast in both themes.

---

## 3. Typography

### Families (self-hosted in `client/public/fonts`, no third-party font CDNs)

| Role | Latin | Georgian |
|---|---|---|
| Display (`--font-display`) | **Bodoni Moda** (variable weight and optical size; italic for one accent word or numeral) | **Noto Serif Georgian** (light, 300) |
| Labels and service names (`--font-label`) | **Geist**, caps, tracked | **BPG Nino Mtavruli** (caps-only, tracked) |
| Text (`--font-text`) | **Geist** | **Noto Sans Georgian** |

- Bodoni Moda and Noto Serif Georgian are SIL Open Font License files from Google Fonts,
  Latin and Georgian subsets only.
- BPG Nino Mtavruli is for labels and the three service names only. Georgian body text is
  never all caps.
- **Georgian is never italic.** No Georgian face has an italic, and
  `font-synthesis-style: none` on `html` stops the browser faking one. Where Latin uses an
  italic accent, Georgian stays upright. `tests/unit/fonts.test.ts` guards this, that every
  font file exists and is used, and that nothing loads from a font CDN.
- Preload exactly three files: Noto Sans Georgian (body, primary language), Geist latin
  (labels) and Bodoni Moda latin (the hero letters). Everything else uses `font-display: swap`.

### Scale (fluid, `clamp()`)

| Token | Size | Use |
|---|---|---|
| Hero letters | 200px phone · 17.6vw up to 254px desktop | "M R" / "THE MR Studio" |
| Price numerals | 170 → 232px | Starting prices on the service blocks |
| `--text-display` | 32 → 60px | Section titles |
| `--text-title` | 22 → 30px | Booking rows, sub-section titles |
| `--text-lead` | 17 → 19px | Intro sentences |
| `--text-body` | 16px (17px Georgian) | Running text |
| `--text-small` | 14px | Secondary text, captions |
| `--text-eyebrow` | 10–12px | Labels: uppercase, tracked 0.2em (Latin) / 0.12–0.14em (Georgian) |

- Line height: giant letters 0.855 (the box ends on the baseline, so letters and the
  figure stand on one hairline); display 1.0–1.1; Latin body 1.55; **Georgian body 1.6–1.7**.
- Latin display letter-spacing −0.02em; Georgian display 0 to +0.02em, never negative.
- Measure: running text ≤ 66 characters.
- Numbers: lining numerals; `tabular-nums` for prices in lists, times, dates, reference numbers.
- Headings use `text-wrap: balance`.

---

## 4. Space, layout, shape

### Spacing scale (px)
`4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 · 160`

- Section padding: **mobile 64–96px**, **desktop 96–160px** (`--section-y`).
- Gaps between sibling blocks use `gap`, not margins.

### Layout
| Range | Composition |
|---|---|
| < 768px | Single column, 20px gutters, app-like. Bottom tab bar. |
| 768–1023px | Two columns where content allows, 32px gutters. |
| ≥ 1024px | Editorial 12-column grid, content max **1320px**, 48px gutters. Split layouts, large imagery. No phone column. |

### Shape — square
The public site has square corners: `--radius-xs`, `--radius-s`, `--radius-m` and
`--radius-full` are all `0`. Buttons are rectangles, images are sharp, sheets are square.
Only true dots (the accent dot, the active-tab dot, list bullets) and the sheet's drag
handle are round: `--radius-dot: 999px`. The admin keeps shadcn's own `--radius`.

### Elevation
- Content has **no shadow**. Separation comes from space and 1px `--theme-line` hairlines.
- Only overlays (sheet, side panel, popover, lightbox) get `--shadow-overlay`.

---

## 5. Motion

- One easing everywhere: `--ease: cubic-bezier(0.22, 1, 0.36, 1)`.
- Durations: `--dur-ui: 200ms` (hover, press, toggles), `--dur-reveal: 700ms` (600–900ms);
  the hero rise takes 1.2–1.5s.
- **On load:** the hero letters and the figure rise from behind the hairline; the hairline
  draws across.
- **On scroll** (CSS scroll timelines, an addition only: without support everything is
  simply visible): the figure sinks back behind the line as the hero leaves, section
  headings slide in, service blocks stack over each other on phones, gallery numerals drift
  behind the photos.
- **Always running:** one marquee line of service names and the footer wordmark; a small
  line motif per service. They pause on hover and stop under reduced motion.
- **On tap:** rows fill with ink from the bottom, the booking progress line grows, the
  confirmation draws a tick.
- Content is visible at rest; motion only adds to it. Nothing starts hidden.
- Forbidden: bounce, tilt, magnetic buttons, custom cursors, confetti.
- `prefers-reduced-motion: reduce` → nothing moves. Three switches cover it: the global
  rule in `index.css`, `<MotionConfig reducedMotion="user">` in `App.tsx` (framer keeps
  fades, drops movement), and `scrollBehavior()` from `lib/motion.ts` for every scripted scroll.

---

## 6. Components

Page order: header, hero, offer line (when active), booking list, marquee, services blocks,
gallery, prices, contact. On phones the bottom bar floats over all of it.

### Header
One sticky row of labels on the page ground; an ink hairline appears after 24px of scroll.
- Phones: "Nail & Laser" (as the studio's logo says it) · **THE MR** · KA / EN · theme.
- Desktop (≥1024px): section links · **THE MR** centred · KA / EN · theme · Book (hairline box).
- "THE MR" is tracked 0.5em and scrolls to the top.

### Hero
The studio's name is the picture: giant Bodoni Moda letters with the studio's illustrated
figure standing between them, letters and figure ending on one ink hairline.
- Phones: "M | figure | R" edge to edge (letters 51vw). From 640px: "THE | figure | MR
  *Studio*" on one line (letters 17.6vw, up to 254px).
- All geometry is in `em` of the letter size, so the composition scales as one piece. A
  word box 0.79em tall with line-height 0.855em puts the baseline on the box's bottom edge.
- The figure is `client/public/images/hero-figure.webp`, the illustration cut out of its
  ground. In dark mode it keeps a cream hairline outline, because its jacket is the page's black.
- When the owner uploads a hero (Admin → მთავარი ფოტო) the photo or video keeps its edges:
  it stands between the letters in a square-cornered 3:5 frame, and the letters step back so
  none is covered (`lib/heroLayout.ts`).
- Under the hairline: the address (phones), plus the three services and the phone number
  (desktop), all as labels. Then Book and View prices.
- On load the letters and the figure rise from behind the hairline and the hairline draws;
  on scroll the figure sinks back behind it.

### Phone bottom bar
The only floating element on phones: a flat bar on the bottom edge under one ink hairline.
Home · Services · Gallery · Contact as small caps labels, then **Book** as the ink cell at
the end. A short ink rule on the top edge marks where you are. "Book" opens the booking
sheet. No other floating buttons on mobile.

### Buttons
- **Primary**: ink rectangle (`--theme-accent`), 52px tall, 15px medium text. One per screen.
- **Secondary**: text link with a 1px underline that draws in on hover.
- **Quiet**: hairline box, used inside the booking flow (calendar, change).

### Inputs
Underlined fields on the page ground (56px, 1px ink line that thickens on focus), floating
label, inline validation in calm language under the field (`--theme-danger`).

### Booking list (on the page)
Booking comes first: directly under the hero, the four services as a numbered list
("01 მანიკური →"), service names in the display face. A row fills with ink from its hairline
on hover or touch and opens the booking sheet with that service chosen. Beside it (above it
on phones): the title, "1/3", three progress segments, and "დადასტურებას ელ. ფოსტით მიიღებთ".
Under the list: View prices and the WhatsApp link.

### Booking sheet (the most important screen)
- Phone: vaul bottom sheet, 94% height, drag handle, pinned footer action.
- Desktop: two columns — steps left, a live **appointment card** right that fills in as
  she chooses (service, specialist, date, time, duration, price).
- Stepper: 2px segments with italic numerals.
- Step 1: the four services as numbered hairline rows, then the treatments as hairline rows
  with a square tick box and the price as a display numeral. What is chosen fills with ink.
- Step 2: 14-day strip of hairline date cells + calendar button; times as a grid of hairline
  cells, booked slots struck through.
- Step 3: underlined fields.
- Microcopy: "No prepayment. We'll confirm by email {within X hours}." Clients are confirmed by email, never by phone.
- **Confirmation = invitation card**, an ink block: wordmark, her name, treatment, date and
  time in the display face, reference #, address with map link, Add to calendar, aftercare
  tip, "What to expect". A camel hairline draws in. No confetti.

### Section bar
Gallery and prices open with the same bar: the title large in the display face on the left,
a small label on the right ("01 — 07", "27 პროცედურა").

### Prices (menu)
Columns of groups between hairlines. Group: title and "5 ₾-დან" in the display face over an
ink rule. Row: name (English name and duration muted beneath), dotted leader, the price as a
display numeral, a small arrow. A row opens the booking sheet with that treatment ticked.
Search is an underlined input; the group filter is text tabs.
The owner edits groups, treatments, prices and durations in the admin (ფასები);
the list, the services blocks and the booking sheet all read `/api/price-menu`.

### Marquee
One running line of the four service names in the display face, every second name as an
outline. Decoration only (`aria-hidden`); it pauses on hover and stands still under reduced
motion.

### Services (three blocks)
Three blocks: ink, sand, ink. Each: the name in caps and "01 / 03", a hairline, the starting
price as a giant numeral with "₾-დან", then what it covers and the number of treatments, and
a small moving line drawing (nails, beams, ripples). Numbers come from the owner's price menu
(`serviceStats`), never typed into the page. A block opens its part of the price list.
- Phones: the blocks are pages that stack over each other under the header (sticky).
- From 900px: three columns; each block opens upwards as it scrolls in.
- The line-drawing class names are written out in full in `Services.tsx`: Tailwind drops
  rules whose class names it cannot find in the source.

### Gallery
The owner's photos in sharp frames over giant outline numerals ("01", "02"…), between two
hairlines. Phones: a strip to swipe (scroll snap). From 900px: a row of frames, every second
one set lower. Category filter as text tabs. Lightbox with keyboard and swipe, and a link
that books that service.

### Contact (the page's last block)
An ink block. The phone number is the headline (dial code small and italic, the number in
the display face); under it address (opens the map), hours, email and the Book button.
Beside it WhatsApp, Instagram and Facebook as large italic links between hairlines. Then
the name as one running line and "© 2026 THE MR Studio". Contact details come from the
admin (პარამეტრები → სტუდიის ინფორმაცია). There is no embedded map: the address links to it.

### Offer line
Between two ink hairlines directly under the hero, only when an offer is active: the
owner's message as a label, and, when the message holds a percentage, that number set large
in the display face (`lib/offerPercent.ts`). Dismissible. Never a floating pill.

### Install prompt
Only after a completed booking, inside the confirmation. Never on a first visit —
Chrome's own install banner is held from page load (`lib/installPrompt.ts`).

---

## 7. Imagery

- Real aspect ratios: 4:5 and 3:4 portrait, 3:2 landscape. No arbitrary crops.
- Desktop: full-bleed or `--radius-xs`. Mobile: `--radius-m` inside the app shell.
- Always set `width`/`height` or `aspect-ratio` so nothing shifts.
- Hero image is preloaded; everything below the fold is `loading="lazy"`.
- Dark mode: the hero media is dimmed and warmed slightly (`brightness .8, sepia .12`) so a
  light image never glares as a white block on the ink page.
- Alt text describes the work ("Almond gel manicure in nude"), not the file.

---

## 8. Voice and copy

- Every string goes through `t(ka, en)`. Georgian first, natural, never a word-for-word
  translation of English.
- Short, warm, certain. No exclamation marks, no emoji.
- Name things the way clients do: "Book", "Prices", "Your visit".
- Facts must be true. Owner-supplied facts (confirmation time, opening hours) stay
  hidden until the owner provides them — never invent numbers.
- No slogans or filler lines. The hero headline is the studio's name; section intros are
  a heading only. If a sentence doesn't sound natural in Georgian, cut it.

---

## 9. Accessibility and performance

- WCAG AA contrast for all text; visible focus ring on every interactive element.
- The booking flow is fully keyboard-usable; sheets trap focus and close on Esc.
- `prefers-reduced-motion` respected everywhere.
- LCP < 2.5s on a mid-range phone; no layout shift from fonts or images.
- Admin code and admin-only styles are split from the public bundle; so are the booking
  sheet (warmed when idle) and the toast UI. Nothing else joins the first-load bundle.
- A saved dark theme is applied by an inline script in `index.html` before first paint.

---

## 10. Admin

Georgian throughout (the owner's language), formal voice, same tokens as the site.
Built for a phone first: one scrolling tab row, one-tap call/WhatsApp on bookings,
confirmations before anything is deleted. Content tables (`price_groups`,
`price_items`, `studio_info`) are created and seeded by the server on start-up —
the droplet deploy has no migration step.

---

## 11. Emails

Confirmation and cancellation emails (`server/email-notifications.ts`) follow the
invitation card: 600px table layout, inline CSS, display serif for date and time,
Georgian + English. They still carry the earlier ivory/espresso/gold colours; moving them
to this palette is separate, later work (see the spec's non-goals). Must read correctly in
Gmail dark mode.
