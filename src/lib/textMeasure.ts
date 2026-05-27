/**
 * Canvas-backed text measurement helpers.
 *
 * The worksheet wraps every paragraph to fit the actual rendered row width
 * ("letters per ruled row always max") instead of using a hand-picked
 * character count. Width measurement happens through an offscreen 2D
 * canvas; in non-DOM environments (vitest/jsdom canvas stubs return null)
 * a deterministic char-width fallback keeps tests usable.
 */

let measureCanvas: HTMLCanvasElement | null = null;

function getCtx(): CanvasRenderingContext2D | null {
  if (typeof document === "undefined") return null;
  if (!measureCanvas) {
    measureCanvas = document.createElement("canvas");
  }
  return measureCanvas.getContext("2d");
}

function extractFontSizePx(fontCss: string): number {
  const match = /(\d+(?:\.\d+)?)px/.exec(fontCss);
  return match ? Number(match[1]) : 16;
}

/** Build a canvas-compatible `font` shorthand from family + size in px. */
export function buildFontCss(fontFamily: string, fontPx: number): string {
  return `${fontPx}px ${fontFamily}`;
}

/**
 * Measure pixel width of `text` rendered with the given CSS font shorthand.
 *
 * In environments without a real 2D context (jsdom, SSR), falls back to a
 * deterministic average-character estimate so callers always receive a
 * finite, positive width for non-empty input.
 */
export function measureTextWidthPx(text: string, fontCss: string): number {
  if (text === "") return 0;
  const ctx = getCtx();
  if (ctx) {
    ctx.font = fontCss;
    const measured = ctx.measureText(text).width;
    if (Number.isFinite(measured) && measured > 0) return measured;
  }
  const sizePx = extractFontSizePx(fontCss);
  return text.length * sizePx * 0.55;
}

export type MeasureWidthFn = (text: string) => number;

/**
 * Greedy word-wrap that respects whitespace boundaries and falls back to
 * per-character splitting for unbroken words wider than `maxWidthPx`.
 *
 * The injected `measureWidth` is the only thing tests need to stub.
 */
export function wrapTextToWidthBy(
  text: string,
  maxWidthPx: number,
  measureWidth: MeasureWidthFn,
): string[] {
  if (text === "") return [""];
  if (maxWidthPx <= 0) return [text];

  const tokens = text.split(/(\s+)/).filter((tok) => tok.length > 0);
  const lines: string[] = [];
  let current = "";

  const pushCurrent = (): void => {
    if (current.length === 0) return;
    lines.push(current.replace(/\s+$/u, ""));
    current = "";
  };

  for (const token of tokens) {
    const isSpace = /^\s+$/u.test(token);

    if (isSpace) {
      if (current.length === 0) continue;
      const candidate = current + token;
      if (measureWidth(candidate) <= maxWidthPx) {
        current = candidate;
      } else {
        pushCurrent();
      }
      continue;
    }

    const candidate = current + token;
    if (measureWidth(candidate) <= maxWidthPx) {
      current = candidate;
      continue;
    }

    pushCurrent();

    if (measureWidth(token) <= maxWidthPx) {
      current = token;
      continue;
    }

    /*
      The single word is wider than the available row — slice it greedily
      character by character so practice rows still respect the rule width.
    */
    let remainder = token;
    while (remainder.length > 0) {
      let cut = remainder.length;
      while (cut > 1 && measureWidth(remainder.slice(0, cut)) > maxWidthPx) {
        cut -= 1;
      }
      lines.push(remainder.slice(0, cut));
      remainder = remainder.slice(cut);
    }
  }

  pushCurrent();
  return lines.length > 0 ? lines : [""];
}

/** Convenience wrapper around `wrapTextToWidthBy` that uses canvas measureText. */
export function wrapTextToWidth(text: string, fontCss: string, maxWidthPx: number): string[] {
  return wrapTextToWidthBy(text, maxWidthPx, (s) => measureTextWidthPx(s, fontCss));
}
