# Build prompt (`BUILDPROMPT.MD`)

This file records the evergreen contract for automation and contributors:

1. **Product:** Handwriting worksheet generator — ruled printable rows, two bundled local handwriting fonts (Tangerine, Milton One), adjustable sizing, optional model + blank row pairs for tracing practice.
2. **Implementation stack:** React + TypeScript via Vite, Vitest + Testing Library tests, printable layout via `@media print` helpers.
3. **Documentation:** Docusaurus-powered site lives in `docs-site/`; summaries and navigation pointers live under [`docs/`](docs/README.md).
4. **Quality bar:** Preserve accessible labels on form controls and keep typography assets synchronized between `public/fonts/`, `src/fonts.css` (`@font-face`), and `src/lib/fonts.ts` (including each font’s `scriptStyle` metadata).
5. **Testing:** Maintain automated coverage whenever worksheet logic (`worksheetLines`, font metadata) or UX wiring changes materially.
