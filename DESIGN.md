---
name: QuickerLaTeX
description: Engineering-pad graph paper for framing LaTeX into Docs-ready images.
colors:
  navy: "#1E3A5F"
  navy-ink: "#F4F7FA"
  vermilion: "#D64545"
  pad: "#F4F7FA"
  pad-deep: "#F8FBFD"
  grid: "#A8C4D8"
  hairline: "#A8C4D8"
  graphite: "#2B2B2B"
  white: "#FFFFFF"
  status-error: "#FFB4B4"
typography:
  title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.08em"
  mono:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.55
  mono-meta:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.03em"
  export:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "0.04em"
rounded:
  none: "0px"
spacing:
  xs: "8px"
  sm: "10px"
  md: "14px"
  lg: "18px"
  xl: "24px"
  pane-x: "26px"
  pane-y: "22px"
  header: "58px"
  export: "56px"
  grid-cell: "24px"
components:
  button-export:
    backgroundColor: "{colors.white}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.none}"
    padding: "0 8px"
    height: "56px"
  button-export-hover:
    backgroundColor: "color-mix(in srgb, #1E3A5F 8%, white)"
    textColor: "{colors.graphite}"
  button-export-primary:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.none}"
    padding: "0 8px"
    height: "56px"
  button-export-primary-hover:
    backgroundColor: "color-mix(in srgb, #1E3A5F 88%, black)"
    textColor: "{colors.navy-ink}"
  input-source:
    backgroundColor: "{colors.white}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.none}"
    padding: "14px"
    typography: "{typography.mono}"
  topbar:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.navy-ink}"
    height: "58px"
    padding: "0 24px"
  crop-frame:
    backgroundColor: "transparent"
    textColor: "{colors.vermilion}"
    rounded: "{rounded.none}"
---

# Design System: QuickerLaTeX

## Overview

**Creative North Star: "The Engineering Pad"**

QuickerLaTeX is a single offline pad: cool engineering stock, cyan graph lines, graphite math, and a vermilion crop that frames what leaves for Docs. The product is not a split-editor costume — the graph paper is the framing surface, and export is a dense hairline strip at the foot of the shell.

The visual system stays light, technical, and tool-dense. IBM Plex Sans carries chrome; IBM Plex Mono carries source, status, and pad meta. Corners stay sharp. Depth comes from the grid, the crop mask, and navy/white contrast — not soft shadows or cards.

**Key Characteristics:**
- Cool pad stock with a 24px cyan engineering grid as the preview ground
- Navy shell chrome (header + primary export cell) against pad-white workspace
- Vermilion crop frame with square corner handles as the signature interaction
- Sharp hairlines and a four-cell full-bleed export strip
- Plex Sans / Plex Mono pairing; graphite ink for math and source

## Colors

Cool engineering stock: navy structure, cyan grid, graphite ink, vermilion crop — one accent for framing, one for shell.

### Primary
- **Pad Navy** (#1E3A5F): Header shell, primary export cell (COPY IMAGE), caret, focus ring base, and uppercase pane labels.
- **Navy Ink** (#F4F7FA): Text/icons on navy surfaces (brand, primary button label).

### Secondary
- **Vermilion Crop** (#D64545): Crop border, corner handles, math-error and toast-error text. Reserved for framing and failure — not decoration.

### Neutral
- **Cool Pad** (#F4F7FA): Page and shell background.
- **Pad Deep** (#F8FBFD): Graph-paper fill under the grid.
- **Cyan Grid / Hairline** (#A8C4D8): 1px grid lines, pane dividers, field borders, toast hairline.
- **Graphite Ink** (#2B2B2B): Body, source, and rendered KaTeX.
- **White** (#FFFFFF): Textarea, export strip background, select surfaces.
- **Status Error Pink** (#FFB4B4): Topbar status text when `data-state="error"`.

### Named Rules
**The Crop Is the Accent Rule.** Vermilion appears only on the crop (border + handles) and error copy. Do not sprinkle it into chrome, buttons, or backgrounds.

**The Pad Stock Rule.** Workspace backgrounds stay on cool pad / pad-deep. Do not warm the paper or replace the cyan grid with neutral gray rules.

## Typography

**Display Font:** IBM Plex Sans (with system-ui, sans-serif)
**Body Font:** IBM Plex Sans (with system-ui, sans-serif)
**Label/Mono Font:** IBM Plex Mono (with ui-monospace, monospace)

**Character:** Instrument-panel clarity — Sans for brand and export weight; Mono for source, status, scale/size meta, and toasts. No decorative display face.

### Hierarchy
- **Title** (700, 18px, −0.02em): Brand wordmark in the navy topbar.
- **Export** (700, 13px / 12px at ≤860px, 0.04–0.06em): Four-cell export strip labels.
- **Body** (400, ~14px): Default chrome; math color inherits graphite via KaTeX.
- **Mono source** (500, 14px / 1.55): LaTeX textarea.
- **Mono meta** (400, 12px, light tracking): Status (`PAD · OFFLINE · DOCS-READY`), toolbar, pad meta, toast.
- **Label** (700, 12px, 0.08em, uppercase): Pane section titles (present in the build; see Do's and Don'ts for reuse caution).

### Named Rules
**The Two-Voice Rule.** Sans owns brand and export actions; Mono owns source, status, and measurement. Do not invert that pairing.

## Layout

Full-viewport shell: `grid-template-rows: 58px minmax(0,1fr) auto 56px` — navy topbar, split workspace, toast row, export strip. Workspace columns `minmax(280px, 1fr) minmax(320px, 1.2fr)` (~45% / ~55%). Pane padding 22×26px with 10px internal gap; hairline between panes.

Pad preview uses a 24×24px grid background. Pad meta (scale, crop px, hint) sits under the pad in Mono. At `max-width: 860px`, workspace stacks (source ~28vh, preview flex), pane padding tightens to 16×18px, and the export strip becomes a 2×2 grid with navy cell borders.

### Named Rules
**The Full-Bleed Export Rule.** Export is a full-width four-cell (or 2×2) strip flush to the viewport edge — never floating buttons or a carded footer.

## Elevation & Depth

Flat by default. No ambient drop shadows on chrome. Depth is tonal and mask-based: pad-deep under cyan grid, white fields on pad, navy shell bands, and the crop’s outer veil `box-shadow: 0 0 0 9999px rgba(30, 58, 95, 0.18)`. Focus uses `0 0 0 3px` navy-mixed ring. Toast slides 4px with opacity; export cells shift 1px on active.

### Shadow Vocabulary
- **Crop veil** (`0 0 0 9999px rgba(30, 58, 95, 0.18)`): Dims pad outside the crop only.
- **Focus ring** (`0 0 0 3px color-mix(in srgb, #1E3A5F 35%, transparent)`): Keyboard focus.

### Named Rules
**The Mask-Not-Shadow Rule.** Prefer grid, hairlines, and the crop veil over soft elevation. Do not introduce card shadows.

## Shapes

Zero radius everywhere — square fields, square handles (10×10px vermilion with 1.5px graphite border), sharp export cells. Borders are 1px hairline cyan or navy; crop border is 2px vermilion (solid when ready, dashed while editing). Geometry reads as drafting tools on pad stock, not soft UI.

### Named Rules
**The Sharp Drafting Rule.** Keep `border-radius: 0`. No pills, soft cards, or rounded crop handles.

## Components

### Buttons (export strip)
- **Shape:** Sharp cells, full strip height (56px), navy 1px dividers.
- **Secondary cells (SVG / PNG / JPG):** White ground, graphite/navy-weight label; hover mixes 8% navy into white.
- **Primary (COPY IMAGE):** Navy ground, navy-ink label; hover darkens toward black; last cell, no right border.
- **Active / Disabled:** 1px press translate; disabled at 0.45 opacity.

### Inputs / Fields
- **Source textarea:** White, 1px hairline, Mono 500 14px, 14px padding; focus border shifts to navy.
- **Select / range:** Hairline select on white; range accent navy (120px track).

### Navigation
- **Topbar:** Full-width navy, 58px (auto/wrap on narrow), brand 18px/700 left, Mono status right (`PAD · OFFLINE · DOCS-READY`); error status uses status-error pink.

### Signature: Graph-paper pad + vermilion crop
- **Pad:** Hairline box; dual linear-gradient 1px grid at 24px on pad-deep; crosshair cursor.
- **Math stage:** Centered, pointer-events none, graphite KaTeX.
- **Crop:** 2px vermilion frame, four corner handles, move/resize; veil outside crop. Owns the preview.

## Do's and Don'ts

### Do:
- **Do** keep the preview on cyan 24px graph paper over cool pad stock.
- **Do** treat the vermilion crop (and handles) as the framing signature of the preview.
- **Do** use the dense hairline four-cell export strip with navy COPY IMAGE as the primary action.
- **Do** pair IBM Plex Sans for chrome with IBM Plex Mono for source, status, and pad meta.
- **Do** stay sharp-cornered and offline-local in visual language (no cloud-product chrome).

### Don't:
- **Don't** warm the paper, drop the cyan grid, or restyle preview as a blank white editor pane.
- **Don't** use vermilion outside crop chrome and error states.
- **Don't** add soft card elevation, rounded pills, or floating export controls.
- **Don't** turn the shell into a multi-panel IDE; keep one pad story: type → frame → copy/export.
