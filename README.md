# Handwriting worksheet generator

Vite + React single-page utility for printable handwriting practice sheets using two bundled local fonts: **Tangerine** and **Milton One**.

## Quick start

```bash
npm install
npm run dev
```

Visit the URL Vite prints to experiment with wording, handwriting fonts, and ruled spacing — then choose **Print / PDF** so the worksheet page can be saved as a PDF.

## NPM scripts

| Command           | Purpose                              |
|-------------------|--------------------------------------|
| `npm run dev`     | Live-reload authoring UI             |
| `npm run build`   | Type-check + optimized static bundle |
| `npm run preview` | Serve the produced `dist/` build   |
| `npm test`        | Vitest suite                         |
| `npm run docs:start` | Docusaurus dev server (`docs-site/`) |

## Documentation (`/docs` + `docs-site/`)

- [`docs/README.md`](docs/README.md) entry point for locating the Docusaurus project.
- `docs-site/docs/` hosts the authoring guide rendered by Docusaurus.

After `cd docs-site && npm install`, run `npm run docs:start` from the repo root or `npm start` inside `docs-site`.

## Repo contract

Development goals and backlog items live in [`BUILDPROMPT.MD`](BUILDPROMPT.MD).
