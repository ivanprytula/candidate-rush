---
name: Career Survival
description: A shareware arcade job hunt that grows stranger as recruitment software takes over.
colors:
  ink: "#17211d"
  ink-deep: "#101714"
  ink-raised: "#26332c"
  paper: "#e5d7b5"
  paper-light: "#f2e8cc"
  paper-shade: "#cabb98"
  paper-line: "#988668"
  rust: "#bd5141"
  rust-dark: "#843b32"
  amber: "#e2b765"
  leaf: "#a9bf70"
  slate: "#8ca5a0"
  text: "#f0e7ce"
  muted: "#bbb69e"
typography:
  display:
    fontFamily: "'Bowlby One SC', Impact, sans-serif"
    fontSize: "23px"
    fontWeight: 400
    lineHeight: 0.95
  headline:
    fontFamily: "'Bowlby One SC', Impact, sans-serif"
    fontSize: "31px"
    fontWeight: 400
    lineHeight: 1.1
  body:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "'Courier New', ui-monospace, Menlo, Consolas, monospace"
    fontSize: "9px"
    fontWeight: 700
    lineHeight: 1.2
components:
  button-primary:
    backgroundColor: "{colors.rust}"
    textColor: "{colors.paper-light}"
    padding: "8px 13px"
    height: "38px"
  button-play:
    backgroundColor: "{colors.rust}"
    textColor: "{colors.paper-light}"
    typography: "'Bowlby One SC', Impact, sans-serif"
    padding: "8px 13px"
    height: "44px"
  button-secondary:
    backgroundColor: "#303b33"
    textColor: "{colors.text}"
    padding: "8px 13px"
    height: "38px"
  career-row:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "3px 7px"
    height: "32px"
  hud-journey:
    backgroundColor: "#141b17"
    textColor: "{colors.text}"
    padding: "7px 10px"
    height: "67px"
  paper-panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "12px 14px"
  decision-stamp:
    backgroundColor: "#dfc3a9"
    textColor: "#a64439"
    padding: "4px 8px"
---

# Design System: Career Survival

## Overview

**Creative North Star: “The Shareware Hiring Machine”**

Career Survival starts as a warm 1998 shareware platformer and becomes increasingly occupied by the artificial machinery of hiring. Each era changes the scenery and its material cues—paper CVs and beige computers, portal-era offices, then server rooms and synthetic status lights—without changing the candidate or making the playfield harder to read.

The HTML interface borrows from game packaging, paper files, office slips, and red decision stamps. Canvas owns the scrolling world and illustrated game objects; HTML/CSS owns menus, reading, controls, and text-heavy states. The visual identity is arcade first, with recruitment bureaucracy as its satire—not an HR dashboard in costume.

**Key Characteristics:**
- Ink-dark game space, paper-colored documents, and a restrained rust stamp.
- Shareware display lettering for the wordmark and major outcomes; workhorse sans-serif for reading.
- A persistent candidate silhouette across all three eras.
- Rectangular, purpose-driven controls and printed-file structures.
- Role selection changes flavor and collectible weighting, never eligibility.

## Colors

The interface palette uses warm paper and restrained rust against deep green-black; Canvas scenery shifts its accent by era.

### Primary
- **Ink Green** (`#17211d`): Main game-space, control surfaces, and dark interface panels.
- **CV Paper** (`#e5d7b5`): Reading surfaces, role detail, dialogs, results, and Journal.
- **Decision Rust** (`#bd5141`): Primary actions, penalties, and rejection stamps.

### Secondary
- **Archive Amber** (`#e2b765`): Scores, early-era cues, and positive milestone marks.
- **Status Leaf** (`#a9bf70`): Completion and later-era machine indicators.
- **Portal Slate** (`#8ca5a0`): 2010-era details and secondary power-up marks.

### Neutral
- **Deep Ink** (`#101714`): Page surround and deepest panel surfaces.
- **Raised Ink** (`#26332c`): Secondary controls and choice rows.
- **Paper Light** (`#f2e8cc`): High-contrast text on dark surfaces.
- **Muted Copy** (`#bbb69e`): Supporting labels on dark surfaces.

### Named Rules
**The Stamp Rule.** Rust marks a real action or decision—play, penalty, or outcome—not a decorative accent scattered across the interface.

**The Era Shift Rule.** Keep component structure stable while Canvas color and scenery progress from `1998` amber (`#9b5b3e`) through `2010` portal slate (`#557887`) to `2026` synthetic dusk (`#181d31`).

## Typography

**Display / Body / Label-Mono Fonts:** Bowlby One SC (self-hosted), system UI sans-serif, and Courier New for keys and measured data only. Display lettering is reserved for brand, screen titles, and large score/outcome moments; body copy remains conventional and readable.

### Hierarchy
- **Display** (Bowlby One SC, 23px, regular, 0.95 line-height): Wordmark and compact game titles.
- **Headline** (Bowlby One SC, 31px, regular, 1.1 line-height): Major results and decision titles.
- **Title** (system sans-serif, 13–25px, bold): Role and panel headings where display lettering would dominate.
- **Body** (system sans-serif, 9–14px, 1.4–1.5 line-height): Supporting copy, descriptions, and definitions.
- **Label** (Courier New, 7–10px, bold): Controls, score metadata, era tags, and compact technical labels.

## Layout

The game remains a 960×540 landscape stage. `src/main.ts` scales it to the available client width and height with a 20px margin and a maximum scale of 1.5. Menus use a two-column role roster and candidate file; narrow layouts reduce spacing and move the role strip above the selected profile. Results, Profile, and Journal constrain height and scroll their reading content without hiding primary actions.

The HUD uses a three-part top rail: era and level, four-stage recruitment journey, then score and fragments. The central play lane stays unobstructed. CSS adaptation points are 760px and 520px; the game remains keyboard-first and desktop-oriented.

## Elevation & Depth

Use tonal separation and purposeful borders first. The stage and large overlays use soft ambient shadows (`0 24px 70px rgba(0, 0, 0, 0.68)`); controls use a bottom border to suggest a pressable physical key, not an offset shadow. The pause overlay dims the world without blurring it, preserving the player's location.

**Shadow Vocabulary**
- Stage: `0 24px 70px rgba(0, 0, 0, 0.68)` for separation from the browser surround.
- Major panel: `0 18px 48px rgba(0, 0, 0, 0.44)` to lift a paper slip from the world.
- Toast: `0 8px 18px rgba(0, 0, 0, 0.28)` for brief foreground feedback.

## Shapes

The interface is square-edged and built from rectangular paper, files, status plates, and buttons. A 1–2px border defines important boundaries; the 3px button bottom edge provides tactile press feedback. Avoid generic rounded cards and capsule controls. Canvas sprites use crisp, integer-aligned geometry and short integrated labels.

## Components

- **Primary button:** Rust fill, pale text, framed edge, and a 3px bottom border; it depresses on activation. The `PLAY` control is larger and uses the display face.
- **Secondary button:** Raised ink fill with a full border and pale copy; used for resume alternatives, navigation, and controls.
- **Career row:** Compact roster strip with a square role monogram, name, humorous tagline, and best score. Selected rows invert to paper.
- **Candidate file:** Paper panel containing the same runner silhouette, role joke, role-context disclaimer, difficulty selector, best score, and the prominent `PLAY` action.
- **HUD:** Ink rail with era/level, four labeled recruitment stages, a thin progress track, tabular arcade score, fragment shard, and temporary paper-slip toasts.
- **Pause plate:** Dark native-game overlay with visible scenery, a stamped pause mark, resume, Journal, controls, restart, and home actions.
- **Knowledge entry:** Paper index grouped by parent technology. Native disclosure rows reveal full definitions, related material, and references.
- **Results ledger:** Outcome stamp, performance score, run receipt, score ledger, then a separate expandable knowledge section. Actions stay fixed while the ledger scrolls.
- **Event and interview slips:** Paper surfaces with direct event/question headings, readable copy, and tactile response controls.

## Do's and Don'ts

### Do:
- **Do** keep the 1998 → 2010 → 2026 story legible through scenery and era colors.
- **Do** use the rust primary action for the main action and decision stamps.
- **Do** keep roles as flavor and collectible-frequency context, not builds or employment gates.
- **Do** keep long explanations in results and the Knowledge Journal.
- **Do** preserve a visible game world behind pause and event overlays.

### Don't:
- **Don't** turn the interface into an HR dashboard or a generic pixel-art template.
- **Don't** use monospace for body copy or display lettering.
- **Don't** add glow as a general-purpose accent or decorative interface gradients.
- **Don't** imply that score, role, technology, or fragments guarantee an offer.
- **Don't** place long definitions or dense notifications over active gameplay.
