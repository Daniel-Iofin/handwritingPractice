import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FontStyleGallery } from "./FontStyleGallery.tsx";
import { FONT_STYLE_PREVIEW_SENTENCE, HANDWRITING_FONTS } from "../lib/fonts.ts";

describe("FontStyleGallery", () => {
  it("renders each handwriting font label with the shared preview sentence", () => {
    const onSelect = (): void => undefined;
    render(<FontStyleGallery fontPx={28} fonts={HANDWRITING_FONTS} selectedId="tangerine" onSelect={onSelect} />);
    expect(screen.getAllByText(FONT_STYLE_PREVIEW_SENTENCE)).toHaveLength(HANDWRITING_FONTS.length);
    expect(screen.getByRole("button", { name: /^choose handwriting style milton one$/i })).toBeTruthy();
  });

  it("notifies parent when another style chip is activated", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<FontStyleGallery fontPx={28} fonts={HANDWRITING_FONTS} selectedId="tangerine" onSelect={onSelect} />);
    await user.click(screen.getByRole("button", { name: /^choose handwriting style milton one$/i }));
    expect(onSelect).toHaveBeenCalledWith("milton-one");
  });

  it("only renders fonts passed in via the fonts prop", () => {
    const fonts = HANDWRITING_FONTS.slice(0, 2);
    render(<FontStyleGallery fontPx={28} fonts={fonts} selectedId={fonts[0]!.id} onSelect={vi.fn()} />);
    expect(screen.getAllByText(FONT_STYLE_PREVIEW_SENTENCE)).toHaveLength(2);
  });
});
