import { describe, expect, it } from "vitest";

import {
  clamp,
  expandRowsForPractice,
  splitIntoParagraphs,
  worksheetLines,
  worksheetLinesByMeasurer,
} from "./worksheet.ts";

describe("worksheetLines", () => {
  it("splits paragraphs and wraps long prose", () => {
    const text = `First paragraph with many words repeated again and again for testing purposes.

Second line here.`;
    const lines = worksheetLines(text, 40);
    expect(lines[0]).toContain("First paragraph");
    expect(lines.some((line) => line.startsWith("Second line"))).toBe(true);
    expect(lines.join("\n").length).toBeGreaterThan(10);
  });

  it("handles whitespace-only separators by collapsing blanks", () => {
    expect(worksheetLines("", 10)).toEqual([""]);
    expect(worksheetLines("\n\n", 10)).toEqual([""]);
  });

  it("preserves deliberate blank spacer rows inside longer copy", () => {
    expect(worksheetLines("hello\n\nworld", 80)).toEqual(["hello", "", "world"]);
  });

  it("breaks aggressively when no spaces exist", () => {
    expect(worksheetLines("abcdefghi", 5)).toEqual(["abcde", "fghi"]);
  });
});

describe("splitIntoParagraphs", () => {
  it("normalizes CRLF and collapses runs of blank lines into a single spacer", () => {
    expect(splitIntoParagraphs("alpha\r\n\r\n\r\nbeta")).toEqual(["alpha", "", "beta"]);
  });

  it("returns a single empty line for empty input", () => {
    expect(splitIntoParagraphs("")).toEqual([""]);
    expect(splitIntoParagraphs("   \n   ")).toEqual([""]);
  });
});

describe("worksheetLinesByMeasurer", () => {
  /** Deterministic measurer: 1 unit per char (treats whitespace like any other glyph). */
  const oneUnitPerChar = (text: string): number => text.length;

  it("wraps each paragraph to the supplied pixel budget using the injected measurer", () => {
    const text = "the quick brown fox jumps over the lazy dog";
    expect(worksheetLinesByMeasurer(text, 20, oneUnitPerChar)).toEqual([
      "the quick brown fox",
      "jumps over the lazy",
      "dog",
    ]);
  });

  it("preserves blank spacer rows between paragraphs", () => {
    expect(worksheetLinesByMeasurer("hello\n\nworld", 80, oneUnitPerChar)).toEqual([
      "hello",
      "",
      "world",
    ]);
  });

  it("breaks unbreakable words narrower than the row width across multiple rows", () => {
    expect(worksheetLinesByMeasurer("abcdefghij", 4, oneUnitPerChar)).toEqual([
      "abcd",
      "efgh",
      "ij",
    ]);
  });

  it("returns the raw text when width is zero (no wrapping possible yet)", () => {
    expect(worksheetLinesByMeasurer("hello world", 0, oneUnitPerChar)).toEqual(["hello world"]);
  });
});

describe("expandRowsForPractice", () => {
  it("duplicates rows when duplex mode enabled", () => {
    expect(expandRowsForPractice(["alpha", "beta"], true)).toEqual([
      { kind: "model", content: "alpha" },
      { kind: "blank", content: "alpha" },
      { kind: "model", content: "beta" },
      { kind: "blank", content: "beta" },
    ]);
  });

  it("keeps a single trace row when duplex disabled", () => {
    expect(expandRowsForPractice(["gamma"], false)).toEqual([
      { kind: "model", content: "gamma" },
    ]);
  });
});

describe("clamp", () => {
  it("keeps numeric values inside bounds", () => {
    expect(clamp(5, 10, 20)).toBe(10);
    expect(clamp(15, 10, 20)).toBe(15);
    expect(clamp(99, 10, 20)).toBe(20);
  });
});
