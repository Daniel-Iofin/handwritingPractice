export type ScriptStyle = "cursive" | "print";

/**
 * Vertical font metrics expressed as ratios of the em square.
 *
 * `ascender` is the height of the tallest ascenders above the baseline.
 * `xHeight` is the height of lowercase x-height letters above the baseline.
 * `descender` is the depth of descenders below the baseline (positive number).
 *
 * These let the worksheet place each glyph relative to the ruled guidelines
 * (headline / midline / baseline) the same way they would sit on real
 * primary handwriting paper.
 */
export type FontMetrics = {
  ascender: number;
  xHeight: number;
  descender: number;
};

export type FontOption = {
  id: string;
  label: string;
  /** CSS font-family stack (matches @font-face in src/fonts.css) */
  cssFamily: string;
  /** Rough category for filtering: flowing script vs block/manuscript styles */
  scriptStyle: ScriptStyle;
  /** Vertical metrics relative to the em — used to align text to the ruled baseline */
  metrics: FontMetrics;
};

export type ScriptStyleFilter = "all" | ScriptStyle;

/** Sensible fallback metrics for unknown fonts (typical Latin print proportions). */
export const DEFAULT_FONT_METRICS: FontMetrics = {
  ascender: 0.78,
  xHeight: 0.52,
  descender: 0.22,
};

/** Local handwriting fonts bundled under public/fonts/ */
export const HANDWRITING_FONTS: readonly FontOption[] = [
  {
    id: "tangerine",
    label: "Tangerine",
    cssFamily: "'Tangerine', cursive",
    scriptStyle: "cursive",
    /*
      Tangerine is a flourished italic cursive with a small x-height and
      long ascenders / deep descenders. Measured roughly from a 200px
      sample of "Hxgy" so glyphs span the full ruled stripe like real
      cursive practice paper.
    */
    metrics: { ascender: 0.86, xHeight: 0.34, descender: 0.38 },
  },
  {
    id: "milton-one",
    label: "Milton One",
    cssFamily: "'Milton One', cursive",
    scriptStyle: "print",
    /*
      Milton One is a tidy print/manuscript face with a generous x-height
      and modest descenders, closer to standard schoolroom print.
    */
    metrics: { ascender: 0.78, xHeight: 0.55, descender: 0.22 },
  },
] as const;

/** One sentence reused in the visual font picker so styles are comparable side-by-side. */
export const FONT_STYLE_PREVIEW_SENTENCE = "The quick brown fox jumps over the lazy dog.";

export const DEFAULT_FONT_ID = "tangerine";

export function getFontById(id: string): FontOption {
  return HANDWRITING_FONTS.find((f) => f.id === id) ?? HANDWRITING_FONTS[0]!;
}

export function filterFontsByScriptStyle(filter: ScriptStyleFilter): readonly FontOption[] {
  if (filter === "all") {
    return HANDWRITING_FONTS;
  }
  return HANDWRITING_FONTS.filter((f) => f.scriptStyle === filter);
}
