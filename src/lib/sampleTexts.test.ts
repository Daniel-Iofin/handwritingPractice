import { describe, expect, it } from "vitest";

import { LONG_PRACTICE_PASSAGE, PANGRAM_SAMPLES } from "./sampleTexts.ts";
import { worksheetLines } from "./worksheet.ts";

describe("sampleTexts", () => {
  it("keeps the short pangram preset familiar for first paint", () => {
    expect(PANGRAM_SAMPLES).toMatch(/quick brown fox/i);
    expect(PANGRAM_SAMPLES).toMatch(/liquor jugs/i);
  });

  it("ships a verse anthology preset that spans many worksheet rows when wrapped", () => {
    expect(LONG_PRACTICE_PASSAGE.length).toBeGreaterThan(24_500);
    expect(LONG_PRACTICE_PASSAGE).toMatch(/quoth the raven/i);
    expect(LONG_PRACTICE_PASSAGE).toMatch(/Ozymandias/i);
    expect(LONG_PRACTICE_PASSAGE).toMatch(/Kubla Khan/i);
    expect(LONG_PRACTICE_PASSAGE).toMatch(/Casey at the Bat/i);

    const nonEmptyLines = LONG_PRACTICE_PASSAGE.split("\n").filter((line) => line.trim().length > 0);
    expect(nonEmptyLines.length).toBeGreaterThan(200);

    const rows = worksheetLines(LONG_PRACTICE_PASSAGE, 54);
    expect(rows.length).toBeGreaterThan(400);
  });
});
