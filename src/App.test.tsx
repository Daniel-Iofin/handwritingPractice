import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { App } from "./App.tsx";
import { HANDWRITING_FONTS } from "./lib/fonts.ts";

describe("App handwriting worksheet generator", () => {
  it("shows prepopulated pangram copy", () => {
    render(<App />);
    const area = screen.getByLabelText(/^Text to practice$/i) as HTMLTextAreaElement;
    expect(area.value).toMatch(/quick brown fox/i);
    expect(screen.getByLabelText(/^Handwriting font$/i)).toHaveValue("tangerine");
  });

  it("supports toggling duplex practice rows", async () => {
    const user = userEvent.setup();
    render(<App />);
    const duplexBox = screen.getByRole("checkbox", { name: /model line plus blank/i });
    expect(duplexBox).toBeChecked();
    await user.click(duplexBox);
    expect(duplexBox).not.toBeChecked();
  });

  it("style gallery toggle lists every font and updates the dropdown", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(
      screen.queryByRole("group", { name: /handwriting style comparison/i }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: /show one sentence in each font/i }));
    expect(screen.getByRole("group", { name: /handwriting style comparison/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^choose handwriting style milton one$/i }));
    expect(screen.getByLabelText(/^Handwriting font$/i)).toHaveValue("milton-one");
  });

  it("narrows handwriting choices when filtering by print or cursive category", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByLabelText(/^Handwriting font$/i)).toHaveValue("tangerine");
    await user.click(screen.getByRole("radio", { name: /^print$/i }));
    const printSelect = screen.getByLabelText(/^Handwriting font$/i);
    expect(printSelect).toHaveValue("milton-one");
    expect(within(printSelect).getAllByRole("option")).toHaveLength(
      HANDWRITING_FONTS.filter((f) => f.scriptStyle === "print").length,
    );
    await user.click(screen.getByRole("radio", { name: /^cursive$/i }));
    expect(screen.getByLabelText(/^Handwriting font$/i)).toHaveValue("tangerine");
  });

  it("loads an extra-long preset that dwarfs the default pangram sample", async () => {
    const user = userEvent.setup();
    render(<App />);
    const area = screen.getByLabelText(/^Text to practice$/i) as HTMLTextAreaElement;
    const shortLen = area.value.length;
    await user.click(screen.getByRole("button", { name: /poetry anthology/i }));
    expect(area.value.length).toBeGreaterThan(shortLen * 10);
    expect(area.value).toMatch(/quoth the raven/i);
    expect(area.value).toMatch(/Casey at the Bat/i);
  });

  it("does not expose a letters-per-row slider (rows always fill to the rule width)", () => {
    render(<App />);
    expect(screen.queryByLabelText(/letters per ruled row/i)).toBeNull();
  });

  it("exposes the realistic three-line ruled guidelines on the worksheet", () => {
    const { container } = render(<App />);
    expect(container.querySelector(".worksheet-sheet__guide--head")).not.toBeNull();
    expect(container.querySelector(".worksheet-sheet__guide--mid")).not.toBeNull();
    expect(container.querySelector(".worksheet-sheet__guide--base")).not.toBeNull();
  });
});
