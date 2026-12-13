---
name: "Rick and Morty Explorer"
description: "Dark, low-chrome, high-contrast design system for a dense, deliberate Rick and Morty multiverse data browser."
---

## Overview

Rick and Morty Explorer is a static, data-dense multiverse index (826 characters, 51 episodes, 126 locations) designed as a calm, high-precision browsing tool with subtle sci-fi personality. Rather than relying on heavy glassmorphism, nested borders, or oversized display type, the system uses tonal surface steps, tight 8-point spacing, and restrained lime and cyan signals to keep focus on character portraits, episode codes, and dimensional metadata.

## Colors

The palette is **dark-theme only**, anchored by a near-black void (`#0a0b0f`) and subtle neutral surface steps (`4–8%` lighter per tier). Text follows three clear contrast tiers (`#E3E2E8` primary, `#ABAAB0` secondary, `#8D937F` muted). Lime (`#97ce4c`) and cyan (`#22d3ee`) act strictly as functional signals—active navigation, status indicators, episode codes, and key metrics—never as decorative chrome.

```yaml
colors:
  void: "#0a0b0f"
  lime: "#97ce4c"
  cyan: "#22d3ee"
  primary: "#B2EB65"
  on-primary: "#203600"
  primary-container: "#97CE4C"
  on-primary-container: "#182800"
  secondary: "#5DE6FF"
  on-secondary: "#00363E"
  secondary-container: "#00CBE6"
  on-secondary-container: "#002B32"
  error: "#FFB4AB"
  on-error: "#690005"
  error-container: "#93000A"
  on-error-container: "#FFDAD6"
  background: "#0a0b0f"
  on-background: "#E3E2E8"
  surface: "#121317"
  surface-container-lowest: "#0D0E12"
  surface-container-low: "#16171C"
  surface-container: "#1C1D24"
  surface-container-high: "#25262E"
  surface-container-highest: "#2F303A"
  on-surface: "#E3E2E8"
  on-surface-variant: "#ABAAB0"
  on-surface-muted: "#94939B"
  outline: "#8D937F"
  outline-variant: "#262832"
  status-alive: "#97CE4C"
  status-dead: "#FF897D"
  status-unknown: "#919096"
```

## Typography

A disciplined three-family system balances technical clarity with editorial calm: **Red Hat Text** for page titles and entity headings, **Instrument Sans** for dense UI copy and metadata, and **Source Code Pro** (`tabular-nums`) for episode codes (`S01E01`), entity counts, and dimensional coordinates. H1 sizes stay compact (`36px` desktop, `26px` mobile), and metadata uses normal sentence case rather than stacked uppercase micro-labels.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Text"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Text"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.4px
  headline-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Red Hat Text"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Red Hat Text"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Red Hat Text"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.6px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
```

## Layout & Spacing

Desktop layouts use a **12-column fixed-max-width grid** (`max-w-7xl`, `1280px`) with `24px` page padding and `16px` card gutters. Mobile (`390px`) uses a single-column fluid layout with `16px` page padding and compact row lists instead of tall stacked cards. A strict **8-point spacing rhythm** (`4px` half-step for tight inline pairs) keeps ~30% more data visible above the fold.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  section: 40px
```

## Elevation & Depth

Depth is communicated through **tonal surface shifts and spacing**, not borders or drop shadows. Cards sit on `surface-container-low` (`#16171C`) over the `void` (`#0a0b0f`) canvas and step up to `surface-container` (`#1C1D24`) on hover. Avoid nested borders (card → image frame → badge). Hairline dividers (`outline-variant`, `1px`) are reserved exclusively for list/table row separators, section dividers, the top navigation bar, and keyboard focus rings (`2px` cyan/lime outline).

## Shapes

Corner radii follow a crisp, restrained scale (`8px / 12px / 16px`) with zero ornamental pill inflation. Portraits and list cards use `rounded-md` (`12px`), inputs and compact chips use `rounded` (`8px`), and status dots use `rounded-full`.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, CSS-only, and respects `prefers-reduced-motion`. Hover transitions on borderless cards and rows shift background surface tint in `100ms` without layout shift or heavy blur stacks.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy is concise, factual, and scannable—written like a reference manual for a multiverse database. Headings use title or sentence case (never all-caps shouting for body or card titles), and metadata uses normal sentence case (`Last known location`, `Origin`, `Air date`). Numbers, counts, and episode codes (`S01E01`) use monospace `tabular-nums`. Empty states offer one clear reset action (`Clear filters`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **List** → `@components/list.html` — `list-single`, `list-two-line`, `list-leading-icon`, `list-trailing-action`, `list-interactive`, `list-interactive-2`
