import longPoetryAnthology from "./longPoetryAnthology.txt?raw";

/**
 * Built-in practice copy for the worksheet textarea.
 * Short pangrams load on first paint; the long anthology is sized for multipage worksheets.
 */

export const PANGRAM_SAMPLES =
  "The quick brown fox jumps over the lazy dog.\nPack my box with five dozen liquor jugs.";

/**
 * Curated anthology of poems in the public domain in the United States (see headings in `longPoetryAnthology.txt`),
 * concatenated into one workbook string so wrapping can fill dozens of printable pages with duplex tracing rows enabled.
 */
export const LONG_PRACTICE_PASSAGE = longPoetryAnthology.trimEnd();
