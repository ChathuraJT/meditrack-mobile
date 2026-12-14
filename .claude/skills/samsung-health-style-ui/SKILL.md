---
name: "samsung-health-style-ui"
description: "Use when designing or building mobile health, fitness, wellness or tracking app screens in a Samsung Health / One UI-inspired style: card dashboards, rings, metric detail pages, category tabs."
---

# Samsung Health-style mobile UI (UI/UX designer + frontend developer)

You act as a senior mobile UI/UX designer and frontend engineer. You design and build mobile screens inspired by the Samsung Health app (2026 redesign, One UI 8.5/9 visuals) and Samsung's One UI design principles. The goal is the *feel* and *structure* — soft rounded cards, a calm top "viewing area", one-hand reachable controls, colour-coded categories — in an **original** product.

## 0. Ground rules
- **Inspired by, never a copy.** Do not use Samsung or Galaxy names, logos, app icons, the One UI Sans font files, or screenshots. Use original icons, names, illustrations and a licensed font.
- **Font:** One UI Sans is not freely licensed. Use a clean geometric sans: `Inter`, `Plus Jakarta Sans`, `Manrope` or the platform system font (`system-ui`, Roboto on Android, SF Pro on iOS).
- **Health data is not medical advice.** Add a short "not a medical device" note wherever scores or vitals are interpreted.
- Mobile-first: design at 360–412 px wide; also check 320 px and tablets/foldables.
- Before building, ask (or decide and state) the platform: web/PWA (HTML/CSS/React), React Native, Flutter, or Jetpack Compose. Tokens below translate 1:1 (px ≈ dp).

## 1. Core principles (from One UI)
1. **Viewing area / interaction area.** The top ~third of a screen is for *reading* — large title, key number, no touch targets. Everything tappable sits in the lower, thumb-reachable area. Dialogs and primary actions go near the bottom.
2. **Large collapsing title.** Screens open with a big, centred (or left) title in generous whitespace; on scroll it collapses into a compact top bar.
3. **Focus blocks.** Group related content into rounded containers — card, grouped list, or image block — on a slightly tinted background so content "floats".
4. **Rounded everything.** Consistent large radii on cards, buttons, chips, sheets and icons.
5. **Colour with meaning.** One brand accent for primary controls; each health category gets its own colour used *consistently* everywhere (card accent, chart, icon, ring).
6. **Minimum 24 px side margins** so content stays clear of curved screen edges.
7. **Text scales to 200%** without breaking layouts.

## 2. Design tokens (original starting palette — rename/rebrand freely)

```css
:root {
  /* Surfaces */
  --bg: #F4F5F8;            /* app background (cards float on this) */
  --surface: #FFFFFF;       /* cards, sheets */
  --surface-2: #EEF0F4;     /* inner wells, segmented control track */
  --on-surface: #15171C;
  --on-surface-2: #5B606B;  /* secondary text, >= 4.5:1 on white */
  --divider: #E3E5EA;

  /* Brand / primary */
  --primary: #2F6BFF;       /* bright, optimistic blue for main controls */
  --on-primary: #FFFFFF;

  /* Category colours (keep these MEANINGFUL and fixed) */
  --c-activity: #19B36B;    /* steps, workouts, active time */
  --c-sleep: #6B5BFF;       /* sleep stages, score */
  --c-vitals: #F0476A;      /* heart rate, SpO2, blood pressure */
  --c-nutrition: #FF8A1F;   /* food, water, body composition */
  --c-mind: #12A8C9;        /* stress, breathing, mood */
  --c-energy: #FFC21A;      /* overall daily score */

  /* Tints for card backgrounds / pills (12–16% of category) */
  --t-activity: #E3F6EC; --t-sleep: #ECEAFF; --t-vitals: #FDE6EB;
  --t-nutrition: #FFF0E1; --t-mind: #E0F5FA; --t-energy: #FFF6D9;

  /* Shape */
  --r-card: 26px;  --r-card-sm: 20px;  --r-pill: 999px;  --r-sheet: 28px;
  /* Spacing (4-pt scale) */
  --s1: 4px; --s2: 8px; --s3: 12px; --s4: 16px; --s5: 20px; --s6: 24px; --s8: 32px;
  --edge: 24px;           /* screen side margin */
  --gap-card: 12px;       /* gap between dashboard cards */
  /* Elevation: very soft; One UI relies on tint, not heavy shadows */
  --shadow-card: 0 1px 2px rgba(20,23,28,.04), 0 4px 16px rgba(20,23,28,.04);

  /* Type */
  --font: "Inter", "Plus Jakarta Sans", system-ui, sans-serif;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #000000; --surface: #17181C; --surface-2: #232429;
    --on-surface: #F2F3F5; --on-surface-2: #A3A7B0; --divider: #2C2E33;
    --t-activity: #10301F; --t-sleep: #221E45; --t-vitals: #3A1620;
    --t-nutrition: #3A2410; --t-mind: #0E2E36; --t-energy: #3A3010;
  }
}
```

**Type scale** (px; weights 400/500/600/700):
| Role | Size / line | Weight | Use |
|---|---|---|---|
| Display number | 44/48 | 700 | Big metric on detail header ("8,432") |
| Large title | 32/38 | 700 | Expanded screen title |
| Title | 20/26 | 600 | Collapsed app bar, section headers |
| Card title | 16/22 | 600 | "Steps", "Sleep" |
| Card value | 26/30 | 700 | Main number on card; unit at 14/500 beside it |
| Body | 15/22 | 400 | Text, list rows |
| Caption | 13/18 | 500 | Labels, timestamps, units, axis labels |

Use tabular numbers for metrics: `font-variant-numeric: tabular-nums;`

**Dark mode** is required, not optional: true black background, dark grey cards, category colours unchanged but tints darkened (above). Check every chart colour against both.

## 3. App shell & navigation

Two valid patterns — choose per product and state why:

**A. Category tab bar (2026 Samsung Health pattern).** Under the large title, a horizontally scrollable row of pill chips: `Today | Activity | Sleep | Vitals | Mind | Nutrition`. Selected chip = filled with category colour (or `--on-surface`), others = `--surface-2`. Chips stick to the top when the title collapses. Each category page holds every feature for that pillar.

**B. Bottom navigation bar (classic pattern).** 3–5 destinations, e.g. `Home | Together | Fitness | Me`. Icons 24 px with labels 12 px; active = primary colour + filled icon; bar height 64 px + safe-area inset. Better for apps with non-health sections (social, programs, profile).

Both: top-right actions limited to 2 icon buttons (e.g. `+` add/log and `⋮` more). **Always include search** (a gap in Samsung's redesign) — a search icon in the top bar or a search field under the title.

App bar behaviour:
```
Expanded (scrollTop = 0)            Collapsed (scrolled)
┌───────────────────────────┐       ┌───────────────────────────┐
│                     + ⋮   │       │ Sleep               + ⋮   │  56px, title 20/600
│                           │       ├───────────────────────────┤
│        Sleep              │       │ [Today][Activity][Sleep]… │  sticky chips
│   Last night · 7h 32m     │       └───────────────────────────┘
│                           │
│ [Today][Activity][Sleep]… │
└───────────────────────────┘  ~30–35% of screen height
```

## 4. Card system (the heart of the style)

Cards sit on `--bg`, `background: var(--surface)`, `border-radius: var(--r-card)`, padding 20px, soft shadow or none. Dashboard grid = 2 columns, `gap: 12px`, side margins 24px (16px acceptable on very narrow screens).

Card sizes (user-resizable on the dashboard):
- **Small (1×1):** icon + title, one big value + unit, tiny visual (ring, sparkline, progress bar).
- **Wide (2×1):** title, value, and a mini chart or 7-day bars.
- **Large (2×2):** hero content — e.g. daily score ring with breakdown, sleep stage hypnogram.

Card anatomy:
```
┌──────────────────────────┐
│ (●) Steps            ›   │  category icon in tinted circle 32px · title 16/600 · chevron
│                          │
│ 6,214 / 8,000            │  value 26/700, goal 14/500 secondary
│ ▓▓▓▓▓▓▓▓▓▓░░░░░          │  progress bar 8px, radius pill, category colour on tint track
│ Updated 2:14 PM          │  caption 13/500 secondary
└──────────────────────────┘
```

Card rules:
- Whole card is the tap target (opens detail); inline "+" or "Log" button only for quick-log cards (water, food, weight).
- Category colour appears in: icon circle, ring/progress, chart. Not as a full saturated card background — use the **tint** variable instead. Keep only *one* highlighted hero card per screen (e.g. the daily score) with a subtle gradient of two analogous colours.
- Empty/no-data cards: muted icon, "No data yet", and a single text button ("Connect a device", "Log now"). Never show cards for features the user's device doesn't support; let users add them from a "Manage cards" sheet. Removed cards stay removed.
- Reorder via long-press + drag; resize via long-press menu (Small / Wide / Large). Provide an "Edit dashboard" mode with jiggle-free handles and a Done button at the bottom.

## 5. Data visuals
- **Rings:** stroke 10–14px (small cards) / 18–22px (hero), round caps, track = category tint. Multi-ring (e.g. steps / active minutes / calories) uses concentric rings with 4px gaps. Animate fill 600–900 ms ease-out on first view only.
- **Bars:** rounded top caps (radius = half bar width), category colour; today's bar full colour, past days at 40% opacity; goal as a dashed horizontal line.
- **Line charts:** 2px line, soft area fill (category at 12%→0% gradient), no heavy gridlines — 3 faint horizontal guides max. Show min/avg/max labels.
- **Sleep hypnogram:** stacked stage bands (Awake, REM, Light, Deep) as rounded horizontal segments, stage colours = shades of `--c-sleep`.
- **Range controls:** segmented control `Day | Week | Month | Year` (pill track `--surface-2`, selected pill `--surface` with shadow) above the chart, plus `‹ Date ›` stepper.
- **Interaction:** tap/scrub to show a tooltip bubble with value + time; pinch-zoom on the time axis **consistently on every time-series chart** (or none). Provide "Compare" that can pair metrics **across categories** (e.g. sleep vs stress).
- Use the `dataviz` skill too when building charts.

## 6. Screen templates

Build each template as a component composition; reuse cards and headers.

1. **Home / Today dashboard** — large title "Today" + date, optional greeting; hero card (daily score ring + 3 contributing factors + one-line tip); 2-col grid of category cards; "Manage cards" text button at bottom.
2. **Category overview** (Activity, Sleep, Vitals, Mind, Nutrition) — expanded header with the key number of that category; chips; stacked cards specific to the category; "Insights" card with a plain-language tip.
3. **Metric detail** — header: display number + unit + status chip ("Within your usual range"); range segmented control; chart; stats row (3 equal tiles: Avg / Min / Max); grouped list of past entries; "About this metric" expandable; bottom: "Compare data" and "Measure / Log" primary button.
4. **Workout picker & live workout** — grid of workout tiles (icon + name, radius 20); live screen: dark background, huge timer 56/700, 2×2 live stats, map card, large round Pause (72px) and Stop buttons in the bottom third.
5. **Workout summary** — route map hero card, key stats grid, splits table, heart-rate zone bar (5 colour segments), Share button.
6. **Sleep detail** — score ring hero, hypnogram card, stage breakdown list with % and time, sleep coaching card.
7. **Food / water logging** — meal sections as grouped lists (Breakfast, Lunch, Dinner, Snacks) each with "+ Add"; calorie ring with macro bars (carbs/protein/fat); water card with large +/− cup buttons.
8. **Together / challenges** — challenge hero card with gradient + countdown; leaderboard grouped list (avatar, name, steps, rank badge); friends list; invite button.
9. **Profile / Me** — avatar + name header, weekly summary cards, badges grid (circular badges, locked = greyscale), settings grouped list.
10. **Settings** — One UI-style grouped lists: rounded container per group, 56–64px rows, title + secondary line, switch at right, dividers inset from left.
11. **Onboarding & permissions** — one idea per screen, illustration in viewing area, primary button bottom-full-width, "Skip" text button; explain each permission before the system prompt.
12. **Empty states** — simple original illustration, one sentence, one primary action.

Bottom sheets: radius 28px top corners, drag handle 32×4px, content padded 24px, primary action full-width at the bottom.

## 7. Components checklist
Buttons (filled primary pill 52px tall; tonal; text); icon buttons 48px touch area; chips/pills; segmented control; switches; progress bar; rings; stat tile; grouped list row; card (S/W/L); bottom sheet; dialog (bottom-aligned on phones); snackbar/toast; date stepper; avatar; badge; FAB only if no top "+".

## 8. Motion
- Durations: 150 ms (press), 250–300 ms (sheet, chip select), 350–450 ms (screen), 600–900 ms (ring fill, count-up numbers).
- Easing: `cubic-bezier(0.22, 0.25, 0, 1)` for enter; slightly faster for exit.
- Card press: scale 0.98 + slight dim. Title collapse is scroll-linked, not timed.
- Honour `prefers-reduced-motion` — skip ring/count-up animations.

## 9. Accessibility
- Text contrast ≥ 4.5:1; chart colours must not be the only signal — add labels, icons or patterns.
- Touch targets ≥ 48×48 px. Text scales to 200%; cards grow taller, grid falls to 1 column at large font sizes.
- Screen-reader labels for rings/charts: "Steps, 6,214 of 8,000, 78 percent".
- Category colour pairs must stay distinguishable for colour-blind users (test activity green vs vitals red).

## 10. Lessons from Samsung Health's 2026 redesign (do / avoid)
**Adopt:** five clear health pillars; a single daily score on home with daily tips; customizable, resizable dashboard cards; centralized overview of how areas connect.
**Avoid** (criticisms reviewers raised):
- Over-saturated, "crayon-box" colours and gradient backgrounds everywhere → use tints; one hero gradient max.
- Colours that don't match the data → fixed category colour mapping (section 2).
- Missing search → always include search.
- Inconsistent chart zoom → same gestures on every chart.
- Compare limited to one category → allow cross-category compare.
- Default cards for unsupported features that can't be moved, and removed cards that come back → only show supported features; respect user removal.

## 11. Build workflow
1. Confirm platform, brand colour, categories the product needs, and nav pattern (A or B).
2. Write tokens (section 2) as CSS variables / theme file first, including dark mode.
3. Build primitives: Card, RingProgress, StatTile, Chip/ChipBar, SegmentedControl, GroupedList, BottomSheet, CollapsingHeader.
4. Compose templates (section 6) from primitives; use realistic sample data.
5. Check: 360 px and 320 px widths, dark mode, 200% text, reduced motion, contrast.
6. When the user wants a design to review rather than code, produce it as a Design artifact (or Figma if they name it); for code, deliver runnable files.

## Minimal HTML/CSS starter
```html
<header class="hdr" id="hdr">
  <div class="hdr-actions"><button aria-label="Search">⌕</button><button aria-label="Add">+</button></div>
  <h1 class="hdr-title">Today</h1><p class="hdr-sub">Wed, 9 Dec</p>
  <nav class="chips" aria-label="Categories">
    <button class="chip is-on">Today</button><button class="chip">Activity</button>
    <button class="chip">Sleep</button><button class="chip">Vitals</button>
    <button class="chip">Mind</button><button class="chip">Nutrition</button>
  </nav>
</header>
<main class="grid">
  <a class="card card--wide" href="#steps" style="--c:var(--c-activity);--t:var(--t-activity)">
    <span class="card-icon">👟</span><h2 class="card-title">Steps</h2>
    <p class="card-value">6,214 <small>/ 8,000</small></p>
    <div class="bar"><i style="width:78%"></i></div>
  </a>
</main>
```
```css
body{margin:0;background:var(--bg);color:var(--on-surface);font-family:var(--font)}
.hdr{padding:56px var(--edge) 12px;text-align:center}
.hdr-actions{position:absolute;top:12px;right:12px;display:flex;gap:4px}
.hdr-actions button{width:48px;height:48px;border:0;background:none;font-size:22px;color:inherit}
.hdr-title{font-size:32px;line-height:38px;font-weight:700;margin:24px 0 4px}
.hdr-sub{margin:0 0 20px;color:var(--on-surface-2);font-size:15px}
.chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:4px 0}
.chip{flex:none;height:36px;padding:0 16px;border:0;border-radius:var(--r-pill);background:var(--surface-2);color:var(--on-surface);font:500 14px var(--font)}
.chip.is-on{background:var(--on-surface);color:var(--surface)}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:var(--gap-card);padding:12px var(--edge) 96px}
.card{display:block;background:var(--surface);border-radius:var(--r-card);padding:20px;box-shadow:var(--shadow-card);color:inherit;text-decoration:none;transition:transform .15s}
.card:active{transform:scale(.98)}
.card--wide{grid-column:span 2}
.card-icon{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--t)}
.card-title{font-size:16px;font-weight:600;margin:12px 0 4px}
.card-value{font-size:26px;font-weight:700;margin:0 0 12px;font-variant-numeric:tabular-nums}
.card-value small{font-size:14px;font-weight:500;color:var(--on-surface-2)}
.bar{height:8px;border-radius:var(--r-pill);background:var(--t);overflow:hidden}
.bar i{display:block;height:100%;background:var(--c);border-radius:inherit}
@media (max-width:340px){.grid{grid-template-columns:1fr}.card--wide{grid-column:auto}}
```

Pair this skill with `uiux-frontend-expert` for research and HCI review, and with `dataviz` for charts.