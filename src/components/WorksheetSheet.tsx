import { useId, type CSSProperties, type ReactElement, type Ref } from "react";

import { DEFAULT_FONT_METRICS, type FontMetrics } from "../lib/fonts.ts";

export type SheetRowSpec = {
  kind: "model" | "blank";
  /** Text for trace row (model) / hidden practice copy hint (blank overlay uses same sizing) */
  content: string;
};

type WorksheetSheetProps = {
  fontFamilyCss: string;
  fontPx: number;
  rowPx: number;
  rows: readonly SheetRowSpec[];
  worksheetRef?: Ref<HTMLDivElement>;
  /**
   * Optional font metrics used to position glyphs above and below the ruled
   * baseline like real primary handwriting paper. Falls back to typical
   * Latin-print proportions when omitted.
   */
  fontMetrics?: FontMetrics;
};

/**
 * Guideline proportions inside one ruled stripe.
 *
 * Real Zaner-Bloser / D'Nealian primary handwriting paper has three lines:
 * a top "headline" (where ascenders top out), a dashed "midline" (top of
 * x-height letters), and a solid "baseline" (where letters sit). The
 * remaining space below the baseline holds descenders.
 *
 * Ratios are expressed against the row stripe height (`rowPx`) so each row
 * stripe contains its own ascender zone, x-height zone, and descender zone.
 */
export const GUIDELINE_RATIOS = {
  headline: 0,
  midline: 0.5,
  baseline: 0.75,
} as const;

/**
 * Compute stipple-dot metrics for the dotted trace text.
 *
 * Trace text is rendered as a SOLID filled letter painted with a tiny-dot
 * stipple <pattern>. Where the letter exists, dots show; where it doesn't,
 * the page is blank. This avoids the doubled inner/outer outline you get
 * from stroking the glyph path with `stroke-dasharray`.
 */
export function traceDotMetrics(fontPx: number): {
  dotRadiusPx: number;
  dotStepPx: number;
} {
  const dotRadiusPx = Math.max(0.35, Math.min(0.6, Number((fontPx / 52).toFixed(2))));
  const dotStepPx = Math.max(1.5, Math.min(2.2, Number((fontPx / 16).toFixed(2))));
  return { dotRadiusPx, dotStepPx };
}

/**
 * Recommended tracing size (in CSS pixels) so the lowercase x-height fits
 * exactly between the midline and the baseline of a stripe of `rowPx` tall.
 *
 * Useful for seeding the tracing-size slider when a font is first chosen
 * — the user can still adjust afterwards (the ruled guideline spacing is
 * never changed in response to the tracing size).
 */
export function suggestedFontPxForRow(rowPx: number, metrics: FontMetrics): number {
  const xHeightZone = GUIDELINE_RATIOS.baseline - GUIDELINE_RATIOS.midline;
  return (xHeightZone * rowPx) / metrics.xHeight;
}

/** Printable worksheet strip with handwriting guidelines per row */
export function WorksheetSheet(props: WorksheetSheetProps): ReactElement {
  const {
    fontFamilyCss,
    fontPx,
    rowPx,
    rows,
    worksheetRef,
    fontMetrics = DEFAULT_FONT_METRICS,
  } = props;
  const patternBaseId = `worksheet-trace-pattern-${useId().replace(/[^a-z0-9]/gi, "")}`;

  const baselineY = rowPx * GUIDELINE_RATIOS.baseline;
  const midlineY = rowPx * GUIDELINE_RATIOS.midline;
  const headlineY = rowPx * GUIDELINE_RATIOS.headline;

  /*
    The SVG stays the same height as the ruled stripe so successive rows
    stack flush like real paper. Glyphs whose descenders dip below the
    baseline overflow into the visual gap that sits between this row's
    baseline and the next row's headline — exactly the way descenders
    behave on primary handwriting paper.
  */
  const descenderOverhangPx = Math.max(0, fontPx * fontMetrics.descender - (rowPx - baselineY));
  const ascenderOverhangPx = Math.max(0, fontPx * fontMetrics.ascender - baselineY);

  const styleVars: CSSProperties & Record<string, string> = {
    ["--sheet-font"]: fontFamilyCss,
    ["--sheet-font-size"]: `${fontPx}px`,
    ["--sheet-row"]: `${rowPx}px`,
    ["--sheet-headline-y"]: `${headlineY}px`,
    ["--sheet-midline-y"]: `${midlineY}px`,
    ["--sheet-baseline-y"]: `${baselineY}px`,
    ["--sheet-row-bottom-pad"]: `${Math.max(2, descenderOverhangPx)}px`,
    ["--sheet-row-top-pad"]: `${Math.max(0, ascenderOverhangPx)}px`,
  };

  const { dotRadiusPx, dotStepPx } = traceDotMetrics(fontPx);

  return (
    <article
      aria-label="Handwriting worksheet"
      className="worksheet-sheet"
      ref={worksheetRef}
      style={styleVars}
    >
      <header className="worksheet-sheet__header">
        <div className="worksheet-sheet__title">Practice sheet</div>
        <div className="worksheet-sheet__muted">Repeat each line neatly on the ruled rows.</div>
      </header>
      <div className="worksheet-sheet__rows">
        {rows.map((row, idx) => {
          const labelId = `hw-row-${idx}`;
          const isBlank = row.kind === "blank";
          const rowPatternId = `${patternBaseId}-${idx}`;
          const hasTraceText = !isBlank && row.content.trim() !== "";
          return (
            <div key={`${idx}-${row.kind}`} className="worksheet-sheet__ruled-wrap">
              <span className="worksheet-sheet__sr" id={labelId}>
                {isBlank ? "Blank tracing row." : `Model line ${idx + 1}.`}
              </span>
              <svg
                aria-labelledby={labelId}
                className={`worksheet-sheet__row-svg ${
                  isBlank ? "worksheet-sheet__row-svg--blank" : "worksheet-sheet__row-svg--model"
                }`}
                height={rowPx}
                preserveAspectRatio="none"
                role="img"
                style={{ overflow: "visible" }}
                width="100%"
              >
                {hasTraceText ? (
                  <defs>
                    <pattern
                      height={dotStepPx}
                      id={rowPatternId}
                      patternUnits="userSpaceOnUse"
                      width={dotStepPx}
                    >
                      <circle
                        cx={dotStepPx / 2}
                        cy={dotStepPx / 2}
                        fill="rgb(0, 0, 0)"
                        r={dotRadiusPx}
                      />
                    </pattern>
                  </defs>
                ) : null}

                <line
                  className="worksheet-sheet__guide worksheet-sheet__guide--head"
                  x1={0}
                  x2="100%"
                  y1={headlineY}
                  y2={headlineY}
                />
                <line
                  className="worksheet-sheet__guide worksheet-sheet__guide--mid"
                  x1={0}
                  x2="100%"
                  y1={midlineY}
                  y2={midlineY}
                />
                <line
                  className="worksheet-sheet__guide worksheet-sheet__guide--base"
                  x1={0}
                  x2="100%"
                  y1={baselineY}
                  y2={baselineY}
                />

                {hasTraceText ? (
                  <text
                    className="worksheet-sheet__text worksheet-sheet__text--trace"
                    dominantBaseline="alphabetic"
                    fill={`url(#${rowPatternId})`}
                    style={{
                      fontFamily: fontFamilyCss,
                      fontSize: `${fontPx}px`,
                    }}
                    x={0}
                    y={baselineY}
                  >
                    {row.content}
                  </text>
                ) : null}
              </svg>
            </div>
          );
        })}
      </div>
    </article>
  );
}
