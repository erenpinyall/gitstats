---
name: GitStats — Yıldızname
description: A midnight star-chart reading of a GitHub profile, built from real GitHub data.
colors:
  void: "#060912"
  night: "#0a0f1c"
  night-2: "#0e1628"
  gold: "#d8b46f"
  gold-high: "#f0d39a"
  bone: "#f0e9da"
  muted: "#b4ad9e"
  dim: "#8e897d"
  line: "rgba(214, 178, 108, 0.24)"
  line-soft: "rgba(214, 178, 108, 0.12)"
  rose: "#d28b8b"
  sky: "#86b9d4"
  sage: "#9ac4a5"
  lilac: "#b9a6d8"
  rust: "#cf8a63"
  amber: "#d6a35f"
  teal: "#7fc4c0"
  no-language: "#6b7892"
typography:
  display:
    fontFamily: "Marcellus, Georgia, serif"
    fontSize: "clamp(46px, 7.4vw, 94px)"
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: "-0.018em"
  title:
    fontFamily: "Marcellus, Georgia, serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.2
  body:
    fontFamily: "Sora, Segoe UI, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "DM Mono, Consolas, monospace"
    fontSize: "7.5px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.09em"
  mono:
    fontFamily: "DM Mono, Consolas, monospace"
    fontSize: "9px"
    fontWeight: 400
    lineHeight: 1.4
spacing:
  xxs: "6px"
  xs: "10px"
  sm: "14px"
  md: "16px"
  lg: "24px"
  xl: "34px"
rounded:
  none: "0px"
  dot: "50%"
components:
  search:
    backgroundColor: "transparent"
    textColor: "#f0e9da"
    border: "1px solid rgba(214, 178, 108, 0.24)"
    height: "46px"
  tab:
    backgroundColor: "transparent"
    textColor: "#b4ad9e"
    borderBottom: "2px solid transparent"
    height: "44px"
  tab-selected:
    backgroundColor: "transparent"
    textColor: "#d8b46f"
    borderBottom: "2px solid #d8b46f"
  plate:
    backgroundColor: "rgba(7, 11, 21, 0.58)"
    border: "1px solid rgba(214, 178, 108, 0.12)"
  repo-link:
    backgroundColor: "transparent"
    textColor: "#f0e9da"
    minHeight: "24px"
---

# Design System: GitStats — Yıldızname

## Overview

**Creative North Star: "Yıldızname"**

GitStats reads a GitHub profile as a midnight star chart: a near-black sky, antique-gold
rules, bone-white type, and a single data wheel that turns repos into plotted stars. The
astrology is visual only. Every number, repo, event, score, streak, and sentence comes
from the GitHub profile being read; no horoscope copy, burç, daily fortune, or invented
analysis is allowed.

The interface is a one-page reading in four parts: **Genel bakış**, **Repolar**,
**Aktivite**, and **Okuma**. The landing screen introduces the idea; the result screen
keeps identity, ledger, and wheel together, then lets the reader move through the plates.
The tone is quiet and measured — instrument panel, star atlas, printed ledger — without
becoming a dashboard of cards.

This replaces the earlier **Uranometria** paper-and-ink direction. The old direction is
retired. The current live product is the dark Yıldızname system described here.

## Colors

### Sky and metal
- **Void** (`#060912`): page ground. Near-black with a blue undertone, never pure black.
- **Night** (`#0a0f1c`) and **Night 2** (`#0e1628`): plate and control surfaces.
- **Gold** (`#d8b46f`): the single accent. Active tabs, score, the wheel, links on hover,
  key figures, and the small top rule on every plate.
- **Gold high** (`#f0d39a`): focus rings, hover highlights, meter endpoint.
- **Bone** (`#f0e9da`): primary text.
- **Muted** (`#b4ad9e`): body copy and secondary labels.
- **Dim** (`#8e897d`): metadata, notes, captions.
- **Line** and **Line soft**: gold-tinted hairlines for structure and subdivision.

### Data inks
The wheel and charts use a fixed, muted language palette: JavaScript gold, TypeScript sky,
Python sage, HTML rose, CSS lilac, Rust rust, Go teal, Java amber. Additional languages
use the fallback sequence. **No language** is a slate blue-grey (`#6b7892`) and is labelled
**Dil yok**. These colors encode data only; they are not used for actions or surfaces.

### Named rules
**The Night Rule.** Every surface is tinted from the void, night, or night-2 family. Never
place a pure-white panel in the sky.

**The Gold Ration Rule.** Gold marks one thing at a time: the active tab, the score, or the
primary data mark. It is not a decorative wash.

**The Real-Data Rule.** Never add a number, label, prediction, or daily reading that the
GitHub payload does not support. Empty data stays empty and says so.

## Typography

**Display:** Marcellus (Georgia fallback) for the masthead, profile name, plate titles, and
large figures. **UI:** Sora for instructions, descriptions, and labels. **Data:** DM Mono
for counts, dates, identifiers, percentages, and chart annotations.

- **Masthead:** Marcellus, `clamp(46px, 7.4vw, 94px)`, tight leading, one per page.
- **Profile name:** Marcellus, 27–34px, readable at a glance.
- **Plate title:** Marcellus, 18–19px.
- **Body:** Sora, 9.5–15px depending on density; reading passages 11px at 1.7 line height.
- **Labels:** DM Mono, 6.5–8px, uppercase, tracked. Never set a paragraph in mono.

**The Two-Voice Rule.** Marcellus carries names and plate titles. Sora carries the reading.
DM Mono is an instrument readout, not a costume.

## Layout

- Page field: `1320px`; results, tabs, panels, and footer align to `1180px`.
- Landing: masthead + search at left, sample wheel at right, index of four sections beneath.
- Results first viewport: identity and ledger at left, wheel plate at right; tabs directly
  under the grid. The wheel is the memorable moment, not a buried tab.
- Panels: one column for the reading, two columns for paired plates, three compact cards
  for the brightest repos. Panel gutters are 16px; plate padding is 14–18px.
- Mobile order: identity → ledger → wheel → tabs → panel. Panels stack to one column.
- Breakpoints: `1180px`, `1000px`, `720px`, `460px`.

**The First-Viewport Rule.** The result screen must answer "whose profile is this and what
shape does their work make?" before the reader touches a tab.

**The One-Gutter Rule.** Use the existing 16px panel rhythm; do not introduce a second
spacing system inside a tab.

## Elevation & Depth

The system is flat. There are no drop shadows, blurs, glass panels, or rounded cards.
Depth comes from:

- the fixed star field and grain overlay,
- two large low-opacity radial glows (cool sky and warm earth),
- gold hairlines and the short gold rule at each plate head,
- tonal night surfaces that step subtly darker inside a plate,
- the wheel's concentric rings and plotted stars.

**The Hairline Rule.** If two things need separation, use a 1px gold-tinted rule or a
surface tone. A shadow outside a focus ring is a defect.

## Shapes

Everything is square except plotted data. Plates, tabs, buttons, inputs, badges, and bars
use 0 radius. The wheel, stars, dots, and heat cells are the only round or organic forms.
The recurring silhouette is the **plate**: ruled head, small mono note, quiet body. The
second silhouette is the **ledger**: a strip of labelled figures above a rule.

## Components

### Landing
- Masthead set in Marcellus over the star field.
- One search field with a `github.com/` prefix and one primary action.
- Four sample usernames as quiet text buttons.
- Sample wheel and four-part index; a single sentence explains the reading.

### Search and top bar
- Search field is a ruled composite, not a floating pill. Focus is a gold ring on the whole
  composite.
- In results, the top bar keeps the compact search, profile link, and a reset action.
- Minimum interactive height is 24px; primary controls are 32–46px.

### Tabs
- Four tabs: `01 Genel bakış`, `02 Repolar`, `03 Aktivite`, `04 Okuma`.
- Proper `tablist` / `tab` / `tabpanel` roles. Arrow keys, Home, and End move between tabs;
  the active tab is the only one in the tab order. The selected tab has a gold underline.
- Tab selection is reflected in `?u=<username>&tab=<repos|activity|analysis>` so a reading
  can be shared at the same section. `overview` is the clean default and is omitted.

### Plates and ledger
- Plate head: title left, mono note right; 1px soft rule beneath.
- Plate body: quiet night surface, 14–18px padding.
- Brightness plate: large score figure, 0–100 meter, streak/active-day figures.
- Ledger: repo, star, fork, follower, and following figures in a ruled grid.

### Repos
- Top three brightest repos as compact cards, with rank, stars, language, forks, issues, and
  update date.
- Searchable catalogue of all up to 100 mapped repos. Search matches name, description,
  language, and topics. The first 20 render, then "20 repo daha göster"; results count is
  always visible.
- Archived and fork badges are quiet outlined labels. Long descriptions clamp to two lines.

### Activity
- Activity curve with Haftalık / Aylık / Yıllık modes and only the years present in the
  event payload.
- 52-week heatmap using five gold-alpha levels; GitHub's event feed only covers roughly
  90 days, and the plate states that.
- Hour-of-day bars with a peak-hour caption; day-of-week bars with a peak-day caption.
- Event-type bars with counts and percentages. Empty events produce a real empty state.

### Okuma
- Existing rule-based analysis passages, not generated prose: level, technology profile,
  community effect, account age, streak, and development suggestions.
- Technology distribution and a compact summary (dominant language, brightness, stars,
  followers).
- The note explicitly says the reading is derived from data, not a model.

## Motion

- The star field twinkles slowly; the wheel draws in on arrival; bars grow once.
- Hover is a 150–240ms color or surface shift, never a bounce or lift.
- `prefers-reduced-motion: reduce` removes twinkle, entrance, and transitions.

## Accessibility

- Turkish language on the document and throughout the interface.
- Keyboard-complete: search, tabs, tab panels, repo links, filters, and show-more.
- Tab panels are labelled by their tabs; selected tabs use `aria-selected`.
- Interactive targets are at least 24×24px; primary controls are larger.
- Focus rings are 2px gold with a 3px offset and must remain visible on every surface.
- Charts expose a text alternative through `role="img"` and descriptive `aria-label`s;
  visual-only bars remain marked as data.
- No color-only status: active tabs, badges, and event kinds also carry text or shape.

## Data and content boundaries

- Source: GitHub REST API through `/api/github`; profile, up to 100 repos, and up to 100
  public events. No login, no persistence.
- Preserve the existing score, streak, and analysis formulas.
- "Yükselen" is the top real language, excluding `Dil yok` and `Diğer`.
- Do not invent astrology readings, burç, günlük yorum, or predictions.
- When data is absent, say it plainly and keep the layout intact.
