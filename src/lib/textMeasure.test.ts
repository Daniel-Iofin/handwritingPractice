import { describe, expect, it } from "vitest";

import {
  buildFontCss,
  measureTextWidthPx,
  wrapTextToWidth,
  wrapTextToWidthBy,
} from "./textMeasure.ts";

describe("buildFontCss", () => {
  it("builds a canvas-shaped font shorthand", () => {
    expect(buildFontCss("'Tangerine', cursive", 36)).toBe("36px 'Tangerine', cursive");
  });
});

describe("measureTextWidthPx", () => {
  it("returns 0 for empty strings", () => {
    expect(measureTextWidthPx("", "30px sans-serif")).toBe(0);
  });

  it("returns a positive, finite width for non-empty input even under the jsdom canvas stub", () => {
    const width = measureTextWidthPx("hello", "30px sans-serif");
    expect(Number.isFinite(width)).toBe(true);
    expect(width).toBeGreaterThan(0);
  });
});

describe("wrapTextToWidthBy", () => {
  /** Measures whitespace + glyph characters as 1 unit each. */
  const oneUnitPerChar = (text: string): number => text.length;

  it("returns the original text untouched when the row is wider than the input", () => {
    expect(wrapTextToWidthBy("hi there", 100, oneUnitPerChar)).toEqual(["hi there"]);
  });

  it("greedy-wraps on whitespace boundaries", () => {
    expect(wrapTextToWidthBy("one two three four", 8, oneUnitPerChar)).toEqual([
      "one two",
      "three",
      "four",
    ]);
  });

  it("splits unbreakable words wider than the row budget character by character", () => {
    expect(wrapTextToWidthBy("supercalifragilistic", 6, oneUnitPerChar)).toEqual([
      "superc",
      "alifra",
      "gilist",
      "ic",
    ]);
  });

  it("preserves empty input as a single empty line so the row still renders", () => {
    expect(wrapTextToWidthBy("", 50, oneUnitPerChar)).toEqual([""]);
  });

  it("does not lose leading words when the very first token already exceeds the budget", () => {
    const out = wrapTextToWidthBy("ab cd ef", 1, oneUnitPerChar);
    expect(out.join("")).toBe("abcdef");
  });
});

describe("wrapTextToWidth", () => {
  it("delegates to the canvas-backed measurer for live wrapping", () => {
    const wrapped = wrapTextToWidth("the quick brown fox", "30px sans-serif", 9999);
    expect(wrapped).toEqual(["the quick brown fox"]);
  });

  it("falls back gracefully to a positive width when the canvas is unavailable", () => {
    const wrapped = wrapTextToWidth("alpha beta gamma", "30px sans-serif", 0);
    expect(wrapped).toEqual(["alpha beta gamma"]);
  });
});
