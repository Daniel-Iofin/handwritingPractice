import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  GUIDELINE_RATIOS,
  suggestedFontPxForRow,
  traceDotMetrics,
  WorksheetSheet,
} from "./WorksheetSheet.tsx";

describe("WorksheetSheet tracing presentation", () => {
  it("renders trace text as a stipple of small black dots (single-line per stroke)", () => {
    const { container } = render(
      <WorksheetSheet
        fontFamilyCss="'Tangerine', cursive"
        fontPx={28}
        rowPx={54}
        rows={[{ kind: "model", content: "Aa" }]}
      />,
    );

    const traceText = screen.getByText("Aa");
    expect(traceText.tagName.toLowerCase()).toBe("text");
    expect(traceText).toHaveClass("worksheet-sheet__text--trace");

    const fill = traceText.getAttribute("fill") ?? "";
    expect(fill).toMatch(/^url\(#/);
    // No stroke — outline stroking is what causes the double-parallel-line ghosting we avoid.
    expect(traceText.getAttribute("stroke")).toBeNull();

    const patternId = fill.replace(/^url\(#|\)$/g, "");
    const pattern = container.querySelector(`pattern#${CSS.escape(patternId)}`);
    expect(pattern).not.toBeNull();

    const dot = pattern?.querySelector("circle");
    expect(dot).not.toBeNull();
    expect(dot?.getAttribute("fill")).toBe("rgb(0, 0, 0)");
    expect(Number(dot?.getAttribute("r"))).toBeGreaterThan(0);
    expect(Number(dot?.getAttribute("r"))).toBeLessThan(0.75);
  });

  it("blank tracing rows still display the three ruled guidelines but no trace text", () => {
    const { container } = render(
      <WorksheetSheet
        fontFamilyCss="'Tangerine', cursive"
        fontPx={28}
        rowPx={54}
        rows={[{ kind: "blank", content: "Bb" }]}
      />,
    );

    expect(container.querySelector(".worksheet-sheet__text--trace")).toBeNull();
    expect(container.querySelector("text")).toBeNull();

    const svg = container.querySelector(".worksheet-sheet__row-svg--blank");
    expect(svg).not.toBeNull();
    expect(svg?.querySelectorAll(".worksheet-sheet__guide")).toHaveLength(3);
    expect(svg?.querySelector(".worksheet-sheet__guide--head")).not.toBeNull();
    expect(svg?.querySelector(".worksheet-sheet__guide--mid")).not.toBeNull();
    expect(svg?.querySelector(".worksheet-sheet__guide--base")).not.toBeNull();
  });

  it("model rows draw all three guidelines and place text baseline exactly on the rose rule", () => {
    const rowPx = 60;
    const { container } = render(
      <WorksheetSheet
        fontFamilyCss="'Tangerine', cursive"
        fontMetrics={{ ascender: 0.85, xHeight: 0.34, descender: 0.38 }}
        fontPx={36}
        rowPx={rowPx}
        rows={[{ kind: "model", content: "hello" }]}
      />,
    );

    const svg = container.querySelector(".worksheet-sheet__row-svg--model");
    expect(svg).not.toBeNull();

    const head = svg?.querySelector(".worksheet-sheet__guide--head");
    const mid = svg?.querySelector(".worksheet-sheet__guide--mid");
    const base = svg?.querySelector(".worksheet-sheet__guide--base");
    expect(head?.getAttribute("y1")).toBe(`${rowPx * GUIDELINE_RATIOS.headline}`);
    expect(mid?.getAttribute("y1")).toBe(`${rowPx * GUIDELINE_RATIOS.midline}`);
    expect(base?.getAttribute("y1")).toBe(`${rowPx * GUIDELINE_RATIOS.baseline}`);

    const text = screen.getByText("hello");
    expect(text.getAttribute("y")).toBe(`${rowPx * GUIDELINE_RATIOS.baseline}`);
    expect(text.getAttribute("dominant-baseline")).toBe("alphabetic");
  });

  it("scales dot radius and spacing with font size, keeping dots small and close together", () => {
    const small = traceDotMetrics(18);
    const large = traceDotMetrics(54);

    expect(small.dotRadiusPx).toBeLessThanOrEqual(large.dotRadiusPx);
    expect(small.dotStepPx).toBeLessThanOrEqual(large.dotStepPx);
    expect(large.dotRadiusPx).toBeLessThan(0.75);
    expect(small.dotStepPx).toBeGreaterThan(small.dotRadiusPx * 2);
    expect(large.dotStepPx).toBeGreaterThan(large.dotRadiusPx * 2);
  });

  it("suggestedFontPxForRow lands the x-height between midline and baseline", () => {
    const metrics = { ascender: 0.8, xHeight: 0.5, descender: 0.2 };
    const rowPx = 60;
    const fontPx = suggestedFontPxForRow(rowPx, metrics);
    const xHeightZone = rowPx * (GUIDELINE_RATIOS.baseline - GUIDELINE_RATIOS.midline);
    expect(fontPx * metrics.xHeight).toBeCloseTo(xHeightZone, 5);
  });

  it("collapses empty rows to guidelines only with no trace SVG text", () => {
    const { container } = render(
      <WorksheetSheet
        fontFamilyCss="'Tangerine', cursive"
        fontPx={28}
        rowPx={54}
        rows={[{ kind: "model", content: "" }]}
      />,
    );

    expect(container.querySelector("text")).toBeNull();
    expect(container.querySelectorAll(".worksheet-sheet__guide")).toHaveLength(3);
  });
});
