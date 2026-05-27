import { describe, expect, it } from "vitest";

import {
  DEFAULT_FONT_ID,
  DEFAULT_FONT_METRICS,
  filterFontsByScriptStyle,
  FONT_STYLE_PREVIEW_SENTENCE,
  getFontById,
  HANDWRITING_FONTS,
  type ScriptStyle,
} from "./fonts.ts";

describe("HANDWRITING_FONTS", () => {
  it("exposes the two bundled local families with sensible vertical metrics", () => {
    const scriptStyles = new Set<ScriptStyle>();
    expect(HANDWRITING_FONTS).toHaveLength(2);
    expect(HANDWRITING_FONTS.map((f) => f.id)).toStrictEqual(["tangerine", "milton-one"]);
    expect(HANDWRITING_FONTS.filter((f) => f.scriptStyle === "print")).toHaveLength(1);
    expect(HANDWRITING_FONTS.filter((f) => f.scriptStyle === "cursive")).toHaveLength(1);
    for (const font of HANDWRITING_FONTS) {
      expect(font.id.trim().length).toBeGreaterThan(0);
      expect(font.cssFamily).toContain(font.label.split(" ")[0] ?? "");
      expect(font.scriptStyle).toMatch(/^(cursive|print)$/);
      scriptStyles.add(font.scriptStyle);

      // Each font ships with finite, well-ordered metrics so the worksheet can
      // anchor glyphs to the ruled baseline like real handwriting paper.
      expect(font.metrics.xHeight).toBeGreaterThan(0);
      expect(font.metrics.xHeight).toBeLessThan(font.metrics.ascender);
      expect(font.metrics.descender).toBeGreaterThan(0);
      expect(font.metrics.descender).toBeLessThan(1);
    }
    expect(scriptStyles.has("cursive")).toBe(true);
    expect(scriptStyles.has("print")).toBe(true);
  });

  it("ships fallback default metrics with reasonable proportions", () => {
    expect(DEFAULT_FONT_METRICS.xHeight).toBeLessThan(DEFAULT_FONT_METRICS.ascender);
    expect(DEFAULT_FONT_METRICS.descender).toBeGreaterThan(0);
  });

  it("returns a deterministic default font", () => {
    expect(DEFAULT_FONT_ID).toBe("tangerine");
    expect(getFontById(DEFAULT_FONT_ID)).toBeTruthy();
    expect(getFontById("unknown")).toStrictEqual(HANDWRITING_FONTS[0]);
  });

  it("defines a pangram snippet for comparing fonts visually", () => {
    expect(FONT_STYLE_PREVIEW_SENTENCE).toContain("brown fox");
  });
});

describe("filterFontsByScriptStyle", () => {
  it("returns every font when filter is all", () => {
    expect(filterFontsByScriptStyle("all")).toStrictEqual(HANDWRITING_FONTS);
  });

  it("returns only fonts whose scriptStyle matches", () => {
    const prints = filterFontsByScriptStyle("print");
    const cursives = filterFontsByScriptStyle("cursive");
    expect(prints.every((f) => f.scriptStyle === "print")).toBe(true);
    expect(cursives.every((f) => f.scriptStyle === "cursive")).toBe(true);
    expect(prints.length + cursives.length).toBe(HANDWRITING_FONTS.length);
  });
});
