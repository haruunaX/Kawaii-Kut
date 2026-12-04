<p align="center">
  <img src="public/favicon.svg" alt="Kawaii Kut logo" width="120" />
</p>

# Kawaii Kut ✂️

**Cut the cute.** Kawaii Kut is a web app for making cute, die-cut stickers. Build a sticker from
ready-made kawaii elements, draw your own, add text, and download it or save it to your collection.

## Features

- **Element library:** 35 original kawaii elements in six categories (faces, animals, food & sweets,
  hearts & stars, nature, shapes & bubbles). Tap one to add it to the canvas.
- **Draw your own:** freehand brush with palette colors (or any custom color) and four sizes.
- **Eraser:** erases into the elements and drawings under it, and the erased part moves with them.
- **Text:** add text in the Fredoka font and recolor it with the palette.
- **Edit freely:** move, resize, rotate, duplicate, flip, layer forward/backward, delete, undo/redo, clear.
  Keyboard: Delete, Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z or Ctrl+Y.
- **Die-cut border:** a white outline around the whole sticker (thin, medium or thick, or off),
  with a live preview.
- **Download:** a transparent PNG, cropped to the sticker, at 2× resolution.
- **My Stickers:** save stickers in your browser, then reopen them to keep editing, download them
  again, or delete them.
- Works with mouse and touch, on desktop and phones.

### Where are saved stickers kept?

In your browser's storage (IndexedDB) on this device. There are no accounts and nothing is
uploaded. Clearing your browser data removes saved stickers, so download the ones you want to keep.

## Tech stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4 (theme colors and font in `src/styles/global.css`)
- Fabric.js 7 (canvas editor) + `@erase2d/fabric` (eraser)
- idb-keyval (IndexedDB storage)
- Vitest + Testing Library, oxlint

## Getting started

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

## Scripts

- `npm run dev`: start the dev server
- `npm run build`: type-check and build for production into `dist/`
- `npm run preview`: preview the production build
- `npm test`: run the tests
- `npm run lint`: lint the code

## Project structure

```
src/
  components/         Logo, app header, toast, name dialog
  features/editor/    StickerEditor (Fabric engine), editor page and panels,
                      die-cut border, export, undo/redo history
  features/elements/  built-in element artwork and catalog
  features/gallery/   My Stickers page and browser storage
  styles/             Tailwind entry + Kawaii Kut theme (colors, font)
docs/superpowers/     design spec and implementation plan
```
