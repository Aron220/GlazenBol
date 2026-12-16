---
name: GlazenBol
description: A market price board injected into bol.com. Hairline rows, one market green, and a right-aligned count column that sums to the total.
colors:
  ground: "#ffffff"
  ink: "#1d2420"
  ink-2: "#4a5550"
  ink-3: "#6b746f"
  rule: "#e6ebe8"
  hover: "#f4f7f5"
  market-green: "#1f6b47"
  market-green-ink: "#17583a"
  green-field: "#e8efe9"
  switch-off: "#c9d0cc"
  focus-green: "#2f8a5f"
  dark-ground: "#151b18"
  dark-ink: "#e7ece9"
  dark-ink-2: "#b9c3be"
  dark-ink-3: "#8e9993"
  dark-rule: "#27302c"
  dark-hover: "#1d2521"
  dark-green: "#5cc08f"
  dark-green-ink: "#7fd3a8"
  dark-green-field: "#1d2b24"
  dark-switch-off: "#3a4540"
typography:
  title:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 650
    lineHeight: 1.4
    letterSpacing: "-0.005em"
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  total:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "'tnum'"
  count:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 650
    lineHeight: 1.4
    fontFeature: "'tnum'"
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 650
    lineHeight: 1.4
  welcome-title:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
rounded:
  xs: "6px"
  sm: "8px"
  md: "9px"
  lg: "14px"
  pill: "999px"
  round: "50%"
spacing:
  row-x: "14px"
  row-y: "8px"
  gap: "10px"
  total-inset: "12px"
  edge: "20px"
components:
  panel:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    width: "300px"
  row:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    padding: "8px 14px"
    height: "40px"
  row-hover:
    backgroundColor: "{colors.hover}"
  total:
    backgroundColor: "{colors.green-field}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
  count:
    textColor: "{colors.market-green}"
    typography: "{typography.count}"
    width: "3ch"
  button-primary:
    backgroundColor: "{colors.market-green}"
    textColor: "{colors.ground}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.market-green-ink}"
  text-button:
    textColor: "{colors.market-green-ink}"
    rounded: "{rounded.xs}"
    padding: "4px 6px"
  bubble:
    backgroundColor: "{colors.ground}"
    rounded: "{rounded.round}"
    size: "48px"
  bubble-chip:
    backgroundColor: "{colors.market-green}"
    textColor: "{colors.ground}"
    rounded: "{rounded.md}"
    height: "16px"
  block-pill:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.market-green}"
    rounded: "{rounded.pill}"
    padding: "1px 8px"
---

# Design System: GlazenBol

## Overview

**Creative North Star: "The Marktbord"**

The panel is a market price board. Every filter row carries, right-aligned like a price, how many products it removed on this page, and the rows sum to the total at the top. The board is white, set in ink, divided by hairline rules instead of cards, and uses one deep market green for exactly one meaning: GlazenBol is active, or GlazenBol removed this. The panel sits quietly in a shadow root at the bottom right of bol.com and must feel at home without borrowing bol's identity.

Density is compact and ledger-like: 40px rows, 13px system sans, tabular numerals in fixed-width cells so a changing count never moves a row. The signature is the count column, rolled up into the pale green total and into the chip on the collapsed bubble. Counts tick (a short fade and 3px drop) when they change.

**Key Characteristics:**
- White board, ink text, hairline rules; no cards inside the panel.
- One green (#1f6b47) reserved for "active / removed by GlazenBol"; pale green field for the total.
- Right-aligned count column in a fixed 3ch cell, ending in a shared 30px trail slot (switch or chevron).
- Collapsed state is a 48px round disc; the panel unfolds from it with a clip-path circle.
- Dark theme keeps every role, swapping to a #151b18 ground and a lighter green.

## Colors

A near-monochrome green-tinted neutral set with a single saturated voice.

### Primary
- **Market Green** (#1f6b47): switch on, count numerals, total number, primary button, bubble chip, block-pill text. Dark theme uses Lit Market Green (#5cc08f).
- **Market Green Ink** (#17583a): text on pale green fields (pressed icon buttons, text buttons) and the primary button hover. Dark: #7fd3a8.

### Secondary
- **Green Field** (#e8efe9): the total's ground, pressed-toggle ground, text-button hover, selection. Dark: #1d2b24.

### Neutral
- **Board White** (#ffffff): panel, bubble, toast, welcome card ground. Dark: #151b18.
- **Ink** (#1d2420): primary text and the tooltip ground. Dark: #e7ece9.
- **Ink 2** (#4a5550): secondary text, notes, group titles. Dark: #b9c3be.
- **Ink 3** (#6b746f): meta text, chevrons, zero counts, footer. Dark: #8e9993.
- **Hairline** (#e6ebe8): row rules and select border. Dark: #27302c.
- **Row Hover** (#f4f7f5): row and icon-button hover. Dark: #1d2521.
- **Switch Off** (#c9d0cc): inactive switch track. Dark: #3a4540.
- **Focus Green** (#2f8a5f): 2px focus-visible outline, 2px offset. Dark: #7fd3a8.

### Named Rules
**The One Green Rule.** Green means GlazenBol is on or has removed something. It never decorates, never marks a neutral control, never appears as an accent for its own sake.
**The Same Roles Rule.** Dark theme re-maps values, not roles: every token above has a dark twin used for the same job.

## Typography

**Display Font:** system sans (system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial)
**Body Font:** the same stack
**Label/Mono Font:** none; numerals use tabular figures

**Character:** Plain system UI that borrows the host platform's voice, so the add-on reads as a utility rather than a brand. Hierarchy comes from weight (650/700) and the green numerals, not from size.

### Hierarchy
- **Total** (700, 22px, 1): the headline count in the green field, tabular numerals, min 2ch wide.
- **Welcome Title** (700, 19px): overlay heading, balanced wrap.
- **Title** (650, 14px, -0.005em): panel header.
- **Body** (400, 13px, 1.4): row labels, base size.
- **Count** (650, 13px, tabular): right-aligned, green; zero state is regular weight in Ink 3.
- **Label** (650, 12px): group titles and sub-view titles; meta and notes at 12px regular; footer 11.5px; chip 10px bold.

### Named Rules
**The Fixed Cell Rule.** Any number that can change lives in a fixed-width tabular cell (3ch for row counts), so ticking never shifts layout.

## Layout

A single 300px column (max viewport minus 24px, max height min(640px, 100vh - 40px)) anchored 20px from the bottom-right corner. Rows share a 14px horizontal inset and 10px gap; each is at least 40px tall, with label flexing left, count in a 3ch cell, and a 30px trail slot so counts form one column. The total sits above the rows with a 12px side margin. Groups are separated by a 6px top margin and a 12px/6px group title. Views (main, sellers, brands, settings) swap inside one scrolling region with a thin scrollbar. Modal surfaces (welcome overlay, empty-page toast) are centered and capped (420px card, 440px toast).

## Elevation & Depth

Flat inside, lifted outside. Rows, total and lists carry no shadow; separation is by hairlines and the pale green field. Only free-floating surfaces lift.

### Shadow Vocabulary
- **Panel / card** (`0 10px 30px rgba(20,34,27,0.16), 0 1px 3px rgba(20,34,27,0.08)`): panel, welcome card, toast. Dark: `0 12px 34px rgba(0,0,0,0.5), 0 1px 3px rgba(0,0,0,0.4)`.
- **Bubble** (`0 4px 14px rgba(20,34,27,0.22), 0 1px 3px rgba(20,34,27,0.12)`): rises on hover to `0 8px 22px rgba(20,34,27,0.26)`. Dark adds a 1px hairline ring.
- **Tooltip** (`0 6px 16px rgba(0,0,0,0.18)`).
- **Scrim** (rgba(18,26,22,0.5); dark rgba(0,0,0,0.6)): behind the welcome overlay.

### Named Rules
**The Hairline Not Card Rule.** Inside the panel, group with 1px rules, never nested boxes or per-row shadows.

## Shapes

Soft-cornered but not bubbly. Panel and welcome card 14px; total 9px; buttons and icon buttons 8px; selects 7px; text buttons 6px; tooltips 7px; toast 10px. Switch is a 30x18 pill with a 14px thumb. Block pills on bol's cards and bubble chip are fully rounded. The bubble is a 48px circle, and the panel's collapsed form is a clip-path circle of 24px at the bottom-right corner, so panel and bubble are one shape.

## Components

### Panel Row
Hairline top border, 40px minimum, transparent at rest, Row Hover on hover. Variants: switch row (label, count, switch), link row (label, count or meta, chevron), sort row (label and select, no hover), settings rows with 18px SVG icon in Ink 3.

### Switch
30x18 track in Switch Off, green when checked; white 14px thumb translates 12px over 0.2s. Real checkbox input (role switch) hidden visually; focus ring on the track.

### Count and Total
Count: green, 650, right-aligned, 3ch, tabular; empty state Ink 3 regular. Changing counts play a 0.5s tick (from opacity 0.2 and -3px). Total: green field, 9px radius, 22px green number; zero state becomes transparent with an inset 1px hairline and hides the number.

### Buttons
Primary: Market Green fill, white text (dark theme: #0f1713 text), 8px radius, 8px 16px padding, 650 weight, hover Market Green Ink. Icon button: 30px square, 8px radius, transparent; hover Row Hover; pressed state is green field with green ink. Text button: green-ink 12px 600, hover green field.

### Select
Ground fill, 1px hairline border, 7px radius, native appearance removed, inline SVG chevron; max width 138px.

### Bubble (collapsed)
48px round disc, board ground, logo scaled to 58px and clipped to the disc (the source PNG has wide transparent padding, so the ball fills about 80% of the disc), green count chip at top-right (-4px offset, 16px high, 10px type, ring in ground color). Scales to 1.1 on hover; opens the panel by clip-path circle (0.42s expo-out open, 0.32s close).

### On-page Block Pill
Injected beside sellers and brands on bol's cards: 11px 600 text, 999px radius, hairline-green border (#c9d6ce), white fill, green text; hidden until the listing is hovered or focused (always shown on touch); hover fills green field and darkens border to green; disabled is borderless green field with Ink 2 text. Dark variant under `html.bf-dark-mode`.

### Behalve-modus Controls
Facet-group controls injected into bol's sidebar reuse the same green text link, primary green button and green-field hover, with a dark variant.

### Welcome Overlay
Scrim, centered 420px card at 14px radius with 56px logo, 19px title, numbered steps whose markers are green, one primary button.

## Do's and Don'ts

### Do:
- **Do** put every per-filter count in the right-aligned 3ch tabular cell and let the rows sum to the total.
- **Do** use Market Green (#1f6b47; #5cc08f in dark) only for active, on, or removed-by-GlazenBol.
- **Do** separate content with 1px Hairline rules and the Green Field, not cards.
- **Do** give every state change a short eased transition (0.15 to 0.2s) and honor prefers-reduced-motion by removing transitions and the tick.
- **Do** keep a dark twin for every new color role.

### Don't:
- **Don't** add a second accent hue; warnings and destructive actions are not yet part of the system.
- **Don't** put shadows on rows or nested cards inside the panel; shadows belong to floating surfaces.
- **Don't** let a changing number sit in an auto-width cell.
- **Don't** mimic bol's blue or branding; the board must read as an independent add-on.
- **Don't** treat the build's small drifts as house style: icon sizes mix 15, 16 and 18px.
