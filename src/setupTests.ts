import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

/*
  jsdom's HTMLCanvasElement.getContext is unimplemented and logs a noisy
  "Not implemented" error every time the worksheet's text measurer touches a
  2D context. Our measurement code already handles a `null` context with a
  deterministic fallback, so stub the method to keep test output clean.
 */
if (typeof HTMLCanvasElement !== "undefined") {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => null);
}

afterEach(() => {
  cleanup();
});
