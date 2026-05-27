---
sidebar_position: 2
---

# Worksheet generator guide

## Local development

From the repository root:

```bash
npm install
npm run dev
```

The Vite dev server prints the URL (defaults to `http://localhost:5173`).

## Production bundle

```bash
npm run build
npm run preview
```

## Features

- **Handwriting fonts:** **Tangerine** and **Milton One** are bundled under `public/fonts/` and registered in `src/fonts.css`. Metadata lives in `src/lib/fonts.ts` (Tangerine = **cursive**, Milton One = **print** for the category filter), and each font carries vertical **metrics** (`ascender`, `xHeight`, `descender` ratios) used to anchor glyphs to the ruled baseline. Default selection is Tangerine.
- **Cursive vs print filter:** Under **Handwriting category**, choose **All**, **Cursive**, or **Print**. The dropdown and gallery only list fonts tagged with matching `scriptStyle` metadata; if the current choice is filtered out, selection snaps to the next still-visible font in list order.
- **Visual font gallery:** Enable **Show one sentence in each font** to preview the same pangram (`FONT_STYLE_PREVIEW_SENTENCE`) in every handwriting style in the active category, then click a row to select it (the dropdown stays in sync).
- **Realistic three-line ruling:** Every ruled stripe draws three real guidelines straight out of an SVG so they always line up across rows and print crisply:
  - **Headline** (top, solid sky blue) — where ascenders top out.
  - **Midline** (dashed slate gray) — top of lowercase x-height letters.
  - **Baseline** (solid rose red, slightly thicker) — where letters sit.
  Descenders extend naturally below the baseline into the gap above the next row's headline, exactly like real Zaner-Bloser / D'Nealian primary handwriting paper. Proportions are fixed in `GUIDELINE_RATIOS` inside `WorksheetSheet.tsx` so guideline spacing **never** depends on the tracing-size slider.
- **Trace text on the baseline:** Model rows render as inline SVG `<text>` with `y` set to the rule baseline and `dominant-baseline="alphabetic"`, so glyphs sit on the rose rule and the font's own `ascender` / `descender` ratios decide how much paper they take up above and below. The `fill` references an SVG `<pattern>` that tiles a small black `<circle>` — each glyph is painted as a dense stipple of fine black dots that students trace over. Dot radius and spacing scale with the tracing-size slider via `traceDotMetrics`.
- **Always-max wrapping:** There is no longer a "letters per row" slider. The worksheet measures its rendered width with `ResizeObserver` and `canvas.measureText` (see `src/lib/textMeasure.ts`) and greedy-wraps each paragraph to the widest fit via `worksheetLinesByWidth`. Resize the window and the rows re-flow automatically.
- **Auto-fit tracing size on font change:** Picking a different font re-snaps the tracing-size slider via `suggestedFontPxForRow(rowPx, font.metrics)` so the new font's x-height fits between the midline and the baseline of the current ruled stripe. The user can still drag the slider afterwards. Importantly, moving the tracing-size slider never changes guideline spacing — they remain independent.
- **Duplex practice rows:** When enabled, every modeled line is followed by a blank ruled row (same three guidelines, no trace text) for independent writing.
- **Printing:** Use **Print / PDF** from the browser. Elements marked with `sheet-print-hide` are hidden in print media queries so only the worksheet remains; SVG guidelines and trace pattern are flagged with `print-color-adjust: exact` so colors survive the print stack.
- **Sample text presets:** The textarea starts with two short pangram lines (`PANGRAM_SAMPLES`). **Load pangram samples** restores that copy. **Load poetry anthology** swaps in `LONG_PRACTICE_PASSAGE` — a stitched **public-domain poetry anthology** (source text in `src/lib/longPoetryAnthology.txt`, aggregated in `src/lib/sampleTexts.ts`) including Poe’s *The Raven* (verbatim from Project Gutenberg #1062), Coleridge, Keats, Whitman, Dickinson, Tennyson’s *Charge of the Light Brigade*, Arnold’s *Dover Beach*, Thayer’s *Casey at the Bat*, Joyce Kilmer’s *Trees*, and more — tuned to spill across many ruled rows when duplex tracing is on.

## Tests

```bash
npm test
```

The suite covers line-wrapping logic (`worksheetLines`), font metadata, and basic UI wiring.

## Documentation site (Docusaurus)

```bash
cd docs-site && npm install
npm start
```

Or from the root: `npm run docs:start` (after installing dependencies inside `docs-site` once).

## Customizing fonts

1. Add font files under `public/fonts/<family-id>/` (`.ttf` or `.otf`).
2. Register `@font-face` rules in `src/fonts.css` and add a row to `HANDWRITING_FONTS` in `src/lib/fonts.ts` (`id`, `label`, `cssFamily`, `scriptStyle`).
3. Re-run **`npm test`** and refresh this page when behavior changes.

Source archives (`tangerine.zip`, `milton-one.zip`) live at the repository root for reference.
