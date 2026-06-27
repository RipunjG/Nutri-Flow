---
name: Nutri Flow
description: AI nutrition intelligence — 33 nutrients, daily score, personalized targets.
colors:
  accent: "#0ABF8A"
  accent-light: "#23D9A5"
  accent-dark: "#089970"
  amber-ui: "#E8943A"
  score-excellent: "#22C55E"
  score-good: "#84CC16"
  score-fair: "#F59E0B"
  score-deficit: "#EF4444"
  bg-base: "#0C0C0E"
  bg-card: "#131316"
  bg-elevated: "#1C1C21"
  bg-input: "#18181B"
  text-primary: "#FAFAFA"
  text-secondary: "#A1A1AA"
  text-muted: "#52525B"
  border-faint: "#0D0D0F"
  border-default: "#171719"
  border-accent: "#0D3326"
typography:
  display:
    fontFamily: "'Instrument Serif', Georgia, serif"
    fontSize: "32px"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.005em"
  body:
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif"
    fontSize: "10px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.1em"
  mono:
    fontFamily: "'JetBrains Mono', 'Courier New', monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  page-pad: "20px"
  page-max: "560px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: "13px 20px"
  button-primary-hover:
    backgroundColor: "{colors.accent-light}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: "13px 20px"
  button-ghost:
    backgroundColor: "{colors.bg-card}"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.md}"
    padding: "13px 20px"
  button-ghost-hover:
    backgroundColor: "{colors.bg-elevated}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "13px 20px"
  card:
    backgroundColor: "{colors.bg-card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "24px"
  input:
    backgroundColor: "{colors.bg-input}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  nav-cta:
    backgroundColor: "{colors.accent}"
    textColor: "#FFFFFF"
    rounded: "{rounded.full}"
    size: "48px"
  chip-score:
    backgroundColor: "{colors.bg-card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.full}"
    padding: "5px 16px"
---

# Design System: Nutri Flow

## 1. Overview: The Instrument Room

**Creative North Star: "The Instrument Room"**

Nutri Flow is designed as a precision instrument — a space where every reading matters and clarity earns trust. The surfaces are near-black, calibrated, and still. The accent color — a single, specific emerald green — appears only where action or meaning demands it. The typography pairs an italic serif for human warmth with a geometric sans for system precision, and a monospace face for numbers that deserve to be read like data. Nothing here is decorative for decoration's sake. The craft makes the data feel trustworthy.

Motion is physical and fast. Interactions have mass: cards tilt with perspective, buttons carry magnetic pull, the score arc draws with GSAP precision. This is not a smooth-scroll wellness app with floating blobs; it is a calibrated room where numbers come alive. At rest, the interface is completely still. In motion, it is exactly as fast as it needs to be and no faster.

The system explicitly rejects: generic SaaS dashboards with blue-purple gradient hero-metric cards, chart-library defaults, and gamification badges; and soft wellness aesthetics — pastel blob shapes, watercolor illustrations, gentle rounded-everything surfaces that prioritize reassurance over information.

**Key Characteristics:**
- Three dark surface layers build tonal depth without shadows: base (`#0C0C0E`) → panel (`#131316`) → elevated (`#1C1C21`)
- One accent color (Calibrated Emerald `#0ABF8A`) used with restraint — primary actions and active states only
- Instrument Serif italic carries the score and hero greetings; Plus Jakarta Sans carries everything else; JetBrains Mono carries all numeric data
- GSAP-driven entrance animations (scoped, not orchestrated): arc draws, counter counts, staggered card entrances at 80ms intervals
- Tactile interactions: TiltCard perspective transform, MagneticButton attraction field, custom cursor with dot + ring
- Score color vocabulary (4 semantic states) is the only place multiple accent colors appear simultaneously

## 2. Colors: The Calibrated Palette

A dark-first, single-accent palette. One emerald carries the system; an amber signals caution; score semantics get four discrete states. Everything else is near-black or zinc neutral.

### Primary

- **Calibrated Emerald** (`#0ABF8A`): The primary brand accent. Used on primary buttons, active nav states, progress fills, score highlights, focus rings, and the custom cursor. Its rarity is the point — when it appears, it signals action or achievement.
- **Emerald Highlight** (`#23D9A5`): Hover state of the primary accent. Never used as a standalone color; it is always a response to Calibrated Emerald's presence.
- **Emerald Shadow** (`#089970`): Pressed/active state and the nav CTA active fill. Darker than the brand emerald; used only to close a state loop.

### Secondary

- **Amber Gauge** (`#E8943A`): The UI warning accent. Used for the preloader tagline gradient, caution states, and nutrient values in the fair range. Always paired with Calibrated Emerald contextually; never appears alone as a primary UI color.

### Tertiary (Score Semantic Vocabulary)

Four discrete score states — never interpolated, always discrete:
- **Vital Green** (`#22C55E`): Score 85–100 "Excellent". Also the global `--success` semantic color.
- **Progress Lime** (`#84CC16`): Score 70–84 "Good".
- **Fair Amber** (`#F59E0B`): Score 40–69 "Fair".
- **Deficit Red** (`#EF4444`): Score 0–39 "Needs Work". Also the global `--danger` semantic color.

These four colors appear together only in the ScoreGauge arc and NutrientProgressBar fills. Never use them for decorative purposes.

### Neutral

- **Instrument Black** (`#0C0C0E`): Page background. The deepest surface; nothing sits below this.
- **Panel Surface** (`#131316`): Card and component backgrounds. The primary content layer.
- **Elevated Layer** (`#1C1C21`): Active panels, hover states, elevated menus. Third tonal tier.
- **Input Well** (`#18181B`): Form input backgrounds. Slightly distinct from Panel Surface to signal editability.
- **Primary Ink** (`#FAFAFA`): Headings and primary body text. Not pure white — avoids harshness against near-black surfaces.
- **Secondary Ink** (`#A1A1AA`): Supporting text, labels, and secondary metadata.
- **Muted Ink** (`#52525B`): Placeholder text, eyebrow labels, disabled states, and decorative dividers.

### Named Rules

**The Rarity Rule.** Calibrated Emerald (`#0ABF8A`) appears on ≤15% of any screen's ink area. It is used on primary action triggers, active indicators, and data highlights only. Never use it as a background fill for large surfaces or a decorative accent on inactive elements.

**The Four-State Law.** Score colors are a closed set of exactly four discrete values. Never interpolate between them, blend them as gradients, or add a fifth state. The score is always exactly one of: Deficit Red, Fair Amber, Progress Lime, Vital Green.

**The Amber Split.** Amber Gauge (`#E8943A`) is the UI warning color for labels and caution states. Fair Amber (`#F59E0B`) is the score color for 40–69. They are different colors for different jobs and must never be swapped.

## 3. Typography: The Calibrated Voice

**Display Font:** Instrument Serif (Google Fonts) — italic variant only, weight 400
**Body Font:** Plus Jakarta Sans (Google Fonts) — weights 300, 400, 500, 600, 700, 800
**Data Font:** JetBrains Mono (Google Fonts) — weights 400, 500

**Character:** The pairing is structured around contrast of intent. Instrument Serif italic is the human voice — greetings, score numbers, hero moments. Plus Jakarta Sans is the system voice — labels, buttons, body, navigation. JetBrains Mono is the instrument voice — precise, tabular, for values that deserve to be read like data. Three distinct registers that never step on each other.

### Hierarchy

- **Display** (Instrument Serif, italic, 400, 32px, -0.025em, line-height 1.1): Hero greetings ("Good evening, Alex"), page-level headings that carry personality. Never used for UI labels, buttons, or data values. The score in the ScoreGauge renders in this face at ~52px.
- **Headline** (Plus Jakarta Sans, 700, 20px, -0.01em, line-height 1.2): Section headings within pages. Labels for data groups (Macros, Today's Meals). Maximum weight in the Plus Jakarta Sans system.
- **Title** (Plus Jakarta Sans, 600, 15px, -0.005em, line-height 1.4): Card titles, nutrient names in progress bars, meal names in the list. The workhorse heading tier.
- **Body** (Plus Jakarta Sans, 400, 15px, line-height 1.6): Descriptive copy, meal descriptions, AI suggestion text. Max 65ch line length for prose; UI can run shorter.
- **Label** (Plus Jakarta Sans, 600, 10px, 0.1em tracking, uppercase): Eyebrow text, status badges, nav item labels. Strictly for metadata classification, not for headings.
- **Mono** (JetBrains Mono, 400, 11px, tabular-nums): All nutrient values (`actual / target unit`), percentages, timestamps. Always uses `font-variant-numeric: tabular-nums`.

### Named Rules

**The Italic Signal.** Instrument Serif italic appears in exactly two contexts: hero display headings (greetings, onboarding copy) and the ScoreGauge number. It is a signal of significance. Never use it for body copy, labels, table data, or buttons. If you are tempted to use it for a third context, the context probably doesn't deserve it.

**The Mono Covenant.** Numeric values that carry measurement meaning — nutrient amounts, scores, percentages, dates — render in JetBrains Mono with tabular-nums. This is non-negotiable. Seeing `15.3/20 g` in Plus Jakarta Sans is a calibration failure.

## 4. Elevation: Tonal Depth First

Nutri Flow builds depth through three dark surface tiers before reaching for shadows. The progression from Instrument Black → Panel Surface → Elevated Layer communicates spatial hierarchy without needing explicit box-shadow stacking. Shadows exist as a second layer of expression — ambient depth and accent glow only, never decorative.

### Shadow Vocabulary

- **Ambient Sm** (`0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.5)`): Cards and panels at rest. Applied to `.card` and glass surfaces by default. Provides the minimal sense that a surface is lifted from the page.
- **Ambient Md** (`0 4px 16px rgba(0,0,0,0.5)`): Hover state elevation. Applied when a card or interactive surface is hovered. Not applied at rest.
- **Ambient Lg** (`0 10px 40px rgba(0,0,0,0.6)`): Reserved for modals, drawers, and deep focus states. Use sparingly.
- **Accent Glow** (`0 8px 32px rgba(10,191,138,0.22)`): The signature shadow. Applied to primary buttons and the floating nav CTA. Only permitted when the element also uses the accent color as its background or stroke. Never applied to neutral surfaces.

### Named Rules

**The Tonal-First Rule.** Before adding a box-shadow, exhaust the three surface tiers. If a panel can be distinguished from its parent by using bg-elevated instead of bg-card, no shadow is needed.

**The Glow Gate.** Accent Glow shadow (`rgba(10,191,138,...)`) is permitted only on elements whose background is Calibrated Emerald. A neutral surface with an emerald glow is a broken gate.

**The Two-Level Cap.** Never use more than two shadow values on the same element. The "ghost card" pattern — 1px border AND a wide soft drop-shadow — is prohibited. Pick one: a single solid border at the accent or default border color, or a defined ambient shadow (Sm or Md). Not both as decoration.

## 5. Components

### Buttons

Tactile and composed. Interactions have weight — a 1px lift on hover, a scale-down on press. No bounce, no elastic. Transition timing: `0.15s cubic-bezier(0.22, 1, 0.36, 1)` for transform; `0.15s ease` for color.

- **Shape:** Gently curved (12px radius, `--r-md`)
- **Primary** (`btn-primary`): Calibrated Emerald background (`#0ABF8A`), white text, 13px 20px padding, 600 weight, 14px size. Accent Glow shadow at rest. On hover: Emerald Highlight background, translateY(-1px), expanded glow. On active: scale(0.97). On disabled: 45% opacity.
- **Ghost** (`btn-ghost`): Panel Surface background, 1px border-default border, Secondary Ink text. On hover: Elevated Layer background, stronger border, Primary Ink text. No glow — ghost buttons are non-committal.

### Cards / Containers

- **Corner Style:** Gently curved (16px radius, `--r-lg`). Never exceed 16px on data cards. The `--r-xl` (24px) is reserved for the hero ScoreGauge card only.
- **Background:** Panel Surface (`#131316`) as standard. Elevated Layer (`#1C1C21`) for contextually higher surfaces.
- **Shadow Strategy:** Ambient Sm at rest. No shadow upgrade on hover unless the card is interactive.
- **Border:** 1px `border-default` (rgba white ~9% opacity). Visible enough to define edges on dark surfaces; not strong enough to dominate.
- **TiltCard variant:** Adds a `perspective(1000px)` 3D tilt on mouse move (±6° default) and a radial shine overlay (white at 12% opacity tracking cursor position). Resets smoothly with `0.55s cubic-bezier(0.23,1,0.32,1)`. Applied to the ScoreGauge hero card and key macro cards.

### Inputs / Fields

- **Style** (`glass-input`): Input Well background (`#18181B`), 1px border-default border, 12px radius. Full width. 15px body text.
- **Focus:** Border shifts to Calibrated Emerald; 3px box-shadow using accent-dim (`rgba(10,191,138,0.10)`) as a soft glow ring. No color inversion.
- **Placeholder:** Muted Ink (`#52525B`). Must maintain ≥4.5:1 contrast against the Input Well surface.
- **Error state:** Border color shifts to Deficit Red (`#EF4444`); glow ring uses `rgba(239,68,68,0.10)`.

### Navigation (Bottom Nav)

Fixed bottom bar with frosted glass backdrop (`backdrop-filter: blur(24px) saturate(160%)`). Glass background at `rgba(12,12,14,0.82)` with a 1px top border at `rgba(255,255,255,0.07)`. Height: 68px + `env(safe-area-inset-bottom)`.

- **Nav items:** Icon + 10px label, centered column layout. Inactive: Muted Ink color. Active: Calibrated Emerald color + 3px emerald dot indicator above the icon.
- **Nav CTA (Log action):** 48px circle, Calibrated Emerald fill, floated 6px above the bar via translateY(-6px). Accent Glow shadow. On hover: lifts to -8px. The only element that breaks the nav's horizontal plane.

### Chips and Badges

- **Score label badge** (appears below ScoreGauge): Full-pill shape (9999px radius), background = score color at 8% opacity, border = score color at 21% opacity, text = score color. Uppercase, 12px, 600 weight, 0.07em tracking.
- **Lab/Override badge** (on nutrient bars): accent-dim background, border-accent border, accent text. 9px, uppercase, 0.06em tracking.
- **Over badge** (on nutrient bars when over target): `rgba(239,68,68,0.10)` background, Deficit Red text. Same shape and scale.

### Signature Component: ScoreGauge

The primary data visualization. A 200px SVG arc showing three layers: a decorative outer ring (border-faint), the track (border-faint fill, 12px wide), a bloom glow ring (score color, 18px, 15% opacity, feGaussianBlur), and the active arc (linear gradient from score color at 45% → 100%, feGaussianBlur glow). The score number renders in Instrument Serif italic at ~52px in the score color. A `/100` sub-label sits below in Plus Jakarta Sans at 15px Muted Ink.

Score ≥ 85: two concentric pulse rings at `border: 1.5px solid {score-color}` animate with `pulse-ring` at 2.4s ease-in-out, fading with 0.4 and 0.18 opacity.

GSAP drives the counter (0 → score, 1.6s power3.out) and arc draw simultaneously. No CSS animation fallback for the arc; use `prefers-reduced-motion` to skip to the final state instantly.

## 6. Do's and Don'ts

### Do:

- **Do** use the three dark surface tiers (Instrument Black → Panel Surface → Elevated Layer) to communicate spatial hierarchy before adding shadows.
- **Do** render all numeric nutrient values, scores, and measurements in JetBrains Mono with `font-variant-numeric: tabular-nums`.
- **Do** use Instrument Serif italic exclusively for display-grade hero text and the ScoreGauge score number — nowhere else in the UI.
- **Do** apply Accent Glow shadow (`0 8px 32px rgba(10,191,138,0.22)`) only to elements that are already Calibrated Emerald in background or stroke.
- **Do** scope GSAP animations with `useGSAP()` and a `containerRef` to prevent selector leaks across components.
- **Do** use `scoreColor()` as the sole source of truth for score-driven color. Never hardcode a score color or add a fifth threshold.
- **Do** cap card border-radius at 16px (`--r-lg`). The hero ScoreGauge card may use 24px (`--r-xl`). Nothing else should exceed 16px.
- **Do** respect `prefers-reduced-motion`: all entrance animations, arc draws, and ambient orb drift must resolve to their final state instantly under the reduced-motion media query. Content is never gated behind a transition class.
- **Do** use the nav CTA float (-6px translateY) exclusively for the primary action button in the bottom nav. Do not replicate the float pattern elsewhere.

### Don't:

- **Don't** use blue-purple gradient cards, SaaS-style hero metric layouts, or gamification badge grids. This is the first and primary anti-reference from PRODUCT.md — the visual language must be unrecognizable as a generic B2B SaaS tool.
- **Don't** use pastel blob shapes, watercolor illustrations, rounded-everything soft wellness aesthetics, or reassuring vagueness. Data precision is the brand. Soft edges undermine it.
- **Don't** apply gradient text (`background-clip: text` with a gradient) to functional, semantic, or data-bearing text. If used at all, gradient text is reserved for purely decorative wordmarks and display typography — never for nutrient labels, scores, or UI copy.
- **Don't** pair a `1px border` and a `box-shadow` with more than 8px blur on the same element at rest. Pick one. The ghost-card pattern (thin border + wide soft shadow) is prohibited.
- **Don't** over-round. Cards cap at 16px. Inputs cap at 12px. Full-pill (9999px) is reserved for tags, badges, and the nav CTA. If a radius exceeds 16px on a data card, it is wrong.
- **Don't** use glassmorphism (backdrop-filter blurs) decoratively. It is permitted in exactly one place in the system: the fixed bottom navigation bar overlay. Any new surface requesting glass treatment must justify why it needs an overlay, not just a tonal-layer background.
- **Don't** apply decorative motion to sections or page-load sequences. Motion conveys state (entrance, reveal on scroll, data loaded) — not personality or branding. The preloader is the one exception; it fires once per session and is not a template for other screens.
- **Don't** use `Instrument Serif` outside of display headings and the ScoreGauge. It must not appear in buttons, labels, form fields, table cells, or supporting body text.
- **Don't** use Amber Gauge (`#E8943A`) and Fair Amber (`#F59E0B`) interchangeably. They are different colors for different semantic jobs. Swapping them is a calibration failure visible to careful users.
