import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from "react";

import { FontStyleGallery } from "./components/FontStyleGallery.tsx";
import { suggestedFontPxForRow, WorksheetSheet } from "./components/WorksheetSheet.tsx";
import {
  DEFAULT_FONT_ID,
  filterFontsByScriptStyle,
  getFontById,
  type ScriptStyleFilter,
} from "./lib/fonts.ts";
import { buildFontCss } from "./lib/textMeasure.ts";
import { LONG_PRACTICE_PASSAGE, PANGRAM_SAMPLES } from "./lib/sampleTexts.ts";
import { expandRowsForPractice, worksheetLinesByWidth } from "./lib/worksheet.ts";

import "./App.css";

const DEFAULT_ROW_PX = 56;
const FONT_PX_MIN = 18;
const FONT_PX_MAX = 72;
const ROW_PX_MIN = 42;
const ROW_PX_MAX = 96;

function clampFontPx(value: number): number {
  return Math.max(FONT_PX_MIN, Math.min(FONT_PX_MAX, Math.round(value)));
}

export function App(): ReactElement {
  const [text, setText] = useState(PANGRAM_SAMPLES);
  const [fontId, setFontId] = useState(DEFAULT_FONT_ID);
  const [fontPx, setFontPx] = useState(() =>
    clampFontPx(suggestedFontPxForRow(DEFAULT_ROW_PX, getFontById(DEFAULT_FONT_ID).metrics)),
  );
  const [rowPx, setRowPx] = useState(DEFAULT_ROW_PX);
  const [duplex, setDuplex] = useState(true);
  const [showFontGallery, setShowFontGallery] = useState(false);
  const [scriptStyleFilter, setScriptStyleFilter] = useState<ScriptStyleFilter>("all");
  const [rowWidthPx, setRowWidthPx] = useState(0);
  const worksheetRef = useRef<HTMLDivElement>(null);

  const visibleFonts = useMemo(
    () => filterFontsByScriptStyle(scriptStyleFilter),
    [scriptStyleFilter],
  );

  useEffect(() => {
    if (!visibleFonts.some((f) => f.id === fontId)) {
      setFontId(visibleFonts[0]!.id);
    }
  }, [fontId, visibleFonts]);

  const font = getFontById(fontId);

  /*
    When the user picks a different handwriting font the tracing size
    re-snaps so the new font's x-height fits the current ruled stripe —
    this keeps the guidelines and the letters looking like real paper
    out of the box. Importantly, the guideline-spacing slider (rowPx)
    is *never* changed in response to the tracing-size slider, only the
    other way around.
   */
  useEffect(() => {
    setFontPx((current) => {
      const target = clampFontPx(suggestedFontPxForRow(rowPx, font.metrics));
      const drift = Math.abs(current - target);
      return drift <= 1 ? current : target;
    });
    // We deliberately only react to font changes here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontId]);

  useLayoutEffect(() => {
    const el = worksheetRef.current;
    if (!el) return;
    setRowWidthPx(el.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const next = entry.contentRect?.width ?? (entry.target as HTMLElement).clientWidth;
        if (Number.isFinite(next) && next > 0) {
          setRowWidthPx(next);
        }
      }
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
    };
  }, []);

  const fontCss = useMemo(() => buildFontCss(font.cssFamily, fontPx), [font.cssFamily, fontPx]);

  /*
    Soft-wrap each paragraph to the row's actual rendered pixel width so
    every ruled stripe is filled with as many letters as physically fit
    ("letters per ruled row, always max"). A small left-padding allowance
    keeps the first/last glyphs from clipping the row edges.
   */
  const lines = useMemo(() => {
    const widthAllowance = Math.max(0, rowWidthPx - 4);
    if (widthAllowance <= 0) {
      // First paint before width is known — let the paragraphs render as-is.
      return text.replace(/\r\n/g, "\n").split("\n");
    }
    return worksheetLinesByWidth(text, fontCss, widthAllowance);
  }, [text, fontCss, rowWidthPx]);

  const sheetRows = useMemo(() => expandRowsForPractice(lines, duplex), [lines, duplex]);

  const handlePrint = (): void => {
    window.print();
  };

  return (
    <div className="sheet-shell">
      <header className="sheet-print-hide" style={{ marginBottom: "0.65rem" }}>
        <h1 style={{ margin: "0 0 0.2rem", fontSize: "1.45rem" }}>Handwriting worksheet</h1>
        <p style={{ margin: 0, color: "#475569" }}>
          Pick a handwriting font, tune ruled spacing, print on paper — then trace and write neatly.
        </p>
      </header>

      <section className="sheet-toolbar sheet-print-hide" aria-label="Worksheet controls">
        <div className="sheet-toolbar__row">
          <div className="sheet-field sheet-field--grow">
            <label htmlFor="practice-text" className="sheet-field-label">
              Text to practice
            </label>
            <textarea
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              id="practice-text"
              value={text}
              placeholder="Letters, phrases, pangrams…"
              onChange={(event) => {
                setText(event.target.value);
              }}
            />
          </div>
        </div>
        <div className="sheet-toolbar__row">
          <div className="sheet-field">
            <label htmlFor="font-pick" className="sheet-field-label">
              Handwriting font
            </label>
            <select
              id="font-pick"
              value={fontId}
              onChange={(e) => {
                setFontId(e.target.value);
              }}
            >
              {visibleFonts.map((fontOption) => (
                <option key={fontOption.id} value={fontOption.id}>
                  {fontOption.label}
                </option>
              ))}
            </select>
          </div>
          <div className="sheet-field" role="radiogroup" aria-labelledby="script-style-filter-label">
            <span className="sheet-field-label" id="script-style-filter-label">
              Handwriting category
            </span>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.65rem 1rem",
                alignItems: "center",
              }}
            >
              <label style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontWeight: 500 }}>
                <input
                  checked={scriptStyleFilter === "all"}
                  name="handwriting-category"
                  type="radio"
                  value="all"
                  onChange={() => {
                    setScriptStyleFilter("all");
                  }}
                />
                All
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontWeight: 500 }}>
                <input
                  checked={scriptStyleFilter === "cursive"}
                  name="handwriting-category"
                  type="radio"
                  value="cursive"
                  onChange={() => {
                    setScriptStyleFilter("cursive");
                  }}
                />
                Cursive
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontWeight: 500 }}>
                <input
                  checked={scriptStyleFilter === "print"}
                  name="handwriting-category"
                  type="radio"
                  value="print"
                  onChange={() => {
                    setScriptStyleFilter("print");
                  }}
                />
                Print
              </label>
            </div>
          </div>
          <div className="sheet-field">
            <span className="sheet-field-label">Compare styles visually</span>
            <label
              htmlFor="font-gallery-toggle"
              style={{
                alignItems: "center",
                display: "flex",
                gap: "0.4rem",
                flexDirection: "row",
              }}
            >
              <input
                aria-describedby="font-gallery-toggle-help"
                checked={showFontGallery}
                id="font-gallery-toggle"
                type="checkbox"
                onChange={(event) => {
                  setShowFontGallery(event.target.checked);
                }}
              />
              <span id="font-gallery-toggle-help">Show one sentence in each font</span>
            </label>
          </div>
          <div className="sheet-field">
            <span className="sheet-field-label">Practice rows</span>
            <label
              htmlFor="duplex-toggle"
              style={{
                alignItems: "center",
                display: "flex",
                gap: "0.4rem",
                flexDirection: "row",
              }}
            >
              <input
                aria-describedby="practice-mode-help"
                checked={duplex}
                id="duplex-toggle"
                type="checkbox"
                onChange={(event) => {
                  setDuplex(event.target.checked);
                }}
              />
              <span id="practice-mode-help">Model line plus blank tracing row</span>
            </label>
          </div>
        </div>
        {showFontGallery ? (
          <div className="sheet-print-hide sheet-toolbar__gallery-wrap">
            <FontStyleGallery
              fontPx={fontPx}
              fonts={visibleFonts}
              selectedId={fontId}
              onSelect={setFontId}
            />
          </div>
        ) : null}
        <div className="sheet-toolbar__row">
          <div className="sheet-field">
            <label htmlFor="font-size" className="sheet-field-label">
              Tracing size ({fontPx}px)
            </label>
            <input
              id="font-size"
              type="range"
              min={FONT_PX_MIN}
              max={FONT_PX_MAX}
              value={fontPx}
              onChange={(event) => {
                setFontPx(Number(event.target.value));
              }}
            />
          </div>
          <div className="sheet-field">
            <label htmlFor="row-gap" className="sheet-field-label">
              Guideline spacing ({rowPx}px)
            </label>
            <input
              id="row-gap"
              type="range"
              min={ROW_PX_MIN}
              max={ROW_PX_MAX}
              value={rowPx}
              onChange={(event) => {
                setRowPx(Number(event.target.value));
              }}
            />
          </div>
        </div>
        <div className="sheet-actions">
          <button type="button" onClick={handlePrint}>
            Print / PDF
          </button>
          <button
            className="ghost"
            type="button"
            onClick={() => {
              setText(PANGRAM_SAMPLES);
            }}
          >
            Load pangram samples
          </button>
          <button
            className="ghost"
            type="button"
            onClick={() => {
              setText(LONG_PRACTICE_PASSAGE);
            }}
          >
            Load poetry anthology
          </button>
          <button
            className="ghost"
            type="button"
            onClick={() => {
              setRowPx(DEFAULT_ROW_PX);
              setFontPx(clampFontPx(suggestedFontPxForRow(DEFAULT_ROW_PX, font.metrics)));
              setDuplex(true);
              setScriptStyleFilter("all");
              setFontId(DEFAULT_FONT_ID);
            }}
          >
            Reset sliders
          </button>
          <button
            className="secondary"
            type="button"
            onClick={() => {
              worksheetRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            Jump to worksheet
          </button>
        </div>
      </section>

      <p className="sheet-hint sheet-print-hide">
        Each ruled stripe shows a real three-line guide (headline, dashed midline, rose baseline);
        letters sit on the baseline with ascenders and descenders extending naturally above and
        below — exactly like printed handwriting paper.
      </p>

      <div className="sheet-preview-wrap">
        <WorksheetSheet
          fontFamilyCss={font.cssFamily}
          fontMetrics={font.metrics}
          fontPx={fontPx}
          rowPx={rowPx}
          rows={sheetRows}
          worksheetRef={worksheetRef}
        />
      </div>
    </div>
  );
}
