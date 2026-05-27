import { measureTextWidthPx, wrapTextToWidthBy } from "./textMeasure.ts";

const DEFAULT_CHARS_PER_ROW = 48;

function mergeBlankRuns(paragraphLines: readonly string[]): string[] {
  const mergedRuns: string[] = [];
  for (const segment of paragraphLines) {
    const trimmed = segment.trim();
    const isBlank = trimmed === "";
    const lastWasBlankRow = mergedRuns.at(-1) === "";
    if (isBlank && lastWasBlankRow) {
      continue;
    }
    mergedRuns.push(isBlank ? "" : trimmed);
  }
  return mergedRuns;
}

/** Split clipboard-style paragraphs into worksheet rows, collapsing blank runs. */
export function splitIntoParagraphs(text: string): string[] {
  const normalized = text.replace(/\r\n/g, "\n").trimEnd();
  if (normalized === "") return [""];
  return mergeBlankRuns(normalized.split("\n"));
}

/**
 * Character-count line wrap (legacy helper retained for char-based callers).
 *
 * Newer worksheet rendering wraps to the row's actual pixel width via
 * `worksheetLinesByWidth`, but this is still useful for tests and any
 * callers that just need a deterministic char-count split.
 */
export function worksheetLines(text: string, charsPerRow = DEFAULT_CHARS_PER_ROW): string[] {
  const paragraphs = splitIntoParagraphs(text);
  if (paragraphs.length === 1 && paragraphs[0] === "") return [""];

  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    if (paragraph === "") {
      lines.push("");
      continue;
    }

    let remaining = paragraph;

    while (remaining.length > 0) {
      if (remaining.length <= charsPerRow) {
        lines.push(remaining);
        break;
      }
      let cut = charsPerRow;
      const spaceBeforeCut = remaining.lastIndexOf(" ", cut);
      if (spaceBeforeCut > charsPerRow * 0.5) cut = spaceBeforeCut;
      const chunk = remaining.slice(0, cut).trimEnd();
      lines.push(chunk);
      remaining = remaining.slice(cut).trimStart();
    }
  }

  return lines.length > 0 ? lines : [""];
}

/**
 * Wrap raw paragraph text into rendered rows using a width-based measurer.
 *
 * Each non-blank paragraph is greedy-wrapped to fit `maxWidthPx`; blank
 * paragraphs are preserved as spacer rows. Pass any `MeasureWidthFn` —
 * production code uses `measureTextWidthPx` with the live font CSS,
 * tests can substitute a deterministic stub.
 */
export function worksheetLinesByMeasurer(
  text: string,
  maxWidthPx: number,
  measureWidth: (line: string) => number,
): string[] {
  const paragraphs = splitIntoParagraphs(text);
  const out: string[] = [];
  for (const paragraph of paragraphs) {
    if (paragraph === "") {
      out.push("");
      continue;
    }
    const wrapped = wrapTextToWidthBy(paragraph, maxWidthPx, measureWidth);
    out.push(...wrapped);
  }
  return out.length > 0 ? out : [""];
}

/** Convenience wrapper that builds a measurer from a CSS font shorthand. */
export function worksheetLinesByWidth(
  text: string,
  fontCss: string,
  maxWidthPx: number,
): string[] {
  return worksheetLinesByMeasurer(text, maxWidthPx, (s) => measureTextWidthPx(s, fontCss));
}

/** One practice row might include a faded model plus a blank tracing row when enabled. */
export type WorksheetExpandedRowKind = "blank" | "model";

export function expandRowsForPractice(
  lines: string[],
  duplexMode: boolean,
): Array<{ kind: WorksheetExpandedRowKind; content: string }> {
  if (!duplexMode) {
    return lines.map((content) => ({ kind: "model" as const, content }));
  }

  const out: Array<{ kind: WorksheetExpandedRowKind; content: string }> = [];
  for (const line of lines) {
    out.push({ kind: "model", content: line });
    out.push({ kind: "blank", content: line });
  }
  return out;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}
