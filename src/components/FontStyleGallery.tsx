import type { ReactElement } from "react";

import type { FontOption } from "../lib/fonts.ts";
import { FONT_STYLE_PREVIEW_SENTENCE } from "../lib/fonts.ts";

export type FontStyleGalleryProps = {
  fontPx: number;
  fonts: readonly FontOption[];
  onSelect: (fontId: string) => void;
  selectedId: string;
};

/** Renders the same sentence once per font so the user can compare and pick a style. */
export function FontStyleGallery(props: FontStyleGalleryProps): ReactElement {
  const { fontPx, fonts, onSelect, selectedId } = props;
  const clampedPx = Math.min(40, Math.max(16, Math.round(fontPx * 0.85)));

  return (
    <section
      aria-label="Handwriting style comparison"
      className="font-style-gallery"
      role="group"
    >
      <p className="font-style-gallery__intro" id="font-style-gallery-help">
        Same sentence in every style—click one to use it on the worksheet below.
      </p>
      <ul className="font-style-gallery__list">
        {fonts.map((font) => {
          const pressed = font.id === selectedId;
          return (
            <li key={font.id} className="font-style-gallery__item">
              <button
                aria-describedby="font-style-gallery-help"
                aria-label={`Choose handwriting style ${font.label}`}
                aria-pressed={pressed}
                className={`font-style-gallery__pick${pressed ? " font-style-gallery__pick--current" : ""}`}
                type="button"
                onClick={() => {
                  onSelect(font.id);
                }}
              >
                <span className="font-style-gallery__label">{font.label}</span>
                <span
                  className="font-style-gallery__sentence"
                  style={{
                    fontFamily: font.cssFamily,
                    fontSize: `${clampedPx}px`,
                  }}
                >
                  {FONT_STYLE_PREVIEW_SENTENCE}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
