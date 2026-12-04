<p align="center">
  <img src="public/favicon.svg" alt="Kawaii Kut logo" width="120" />
</p>

# Kawaii Kut ✂️

**Cut the cute.** Kawaii Kut is a web app for making cute, die-cut stickers. Build a sticker from
ready-made kawaii elements, your own photos and freehand drawing, add text, and download it as a PNG.

## Features

- **Element library:** 35 original kawaii elements in six categories (faces, animals, food & sweets,
  hearts & stars, nature, shapes & bubbles) in one scrolling list; the category rail jumps between them.
- **Your photos:** add pictures with the button, by dragging them onto the canvas, or by pasting.
  - Only images are accepted: PNG, JPEG, WebP, GIF and SVG. Other files get a friendly message.
  - Limits: 10 MB and 8000 px per side. Bigger pictures are refused; anything over 1600 px is
    scaled down before it is added.
  - SVGs are turned into a picture, so scripts inside them never run.
- **Remove background:** select a photo and tap the magic wand. It runs on your device; your
  photos are never uploaded. The first time, the app downloads the cutting model (about 40 MB)
  and shows a progress card. Any hand-erasing you did on the photo is kept, and Undo brings the
  original back.
- **Draw your own:** freehand brush with a drag slider for size (2–48 px) and a live size dot,
  12 cute palette colors or any custom color.
- **Eraser:** erases into the elements, photos and drawings under it, and the erased part moves with them.
- **Text:** add text in the Fredoka font and recolor it with the palette.
- **Edit freely:** a floating tool dock (select, draw, erase, text, photo, undo, redo, clear) and a
  little bar above the selected thing (duplicate, flip, forward, backward, delete).
  Keyboard: Delete, Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z or Ctrl+Y, Ctrl/Cmd+V for pictures.
- **Die-cut border:** a white outline around the whole sticker (thin, medium or thick, or off),
  with a live preview.
- **Download:** a transparent PNG, cropped to the sticker, at 2× resolution, with a confetti cheer.
- **Cute and alive:** Kutie the mascot blinks, hops and cheers; a "Cutting the cute…" loading
  screen; floating doodles; squishy buttons; new things pop in. All motion turns off when your
  device asks for reduced motion.
- Works with mouse and touch, on desktop and phones.

Nothing is saved between visits: there is no backend. Download the stickers you want to keep.

## Tech stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4 (theme colors, fonts and shadows in `src/styles/global.css`)
- Fabric.js 7 (canvas editor) + `@erase2d/fabric` (eraser)
- Radix UI primitives (slider, tooltip, dialog, toggle group)
- Motion (animation) and canvas-confetti
- `@imgly/background-removal` (on-device background removal)
- Custom Kawaii Kut icon set (`src/components/icons`)
- Vitest + Testing Library, oxlint

### License note

`@imgly/background-removal` is licensed under the AGPL. That is fine for a personal or portfolio
project; a commercial or closed-source release needs a commercial license from img.ly or a
different background-removal approach.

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
  components/         logo, header, toast
  components/icons/   custom Kawaii Kut icon set
  components/motion/  Kutie mascot, loading screen, progress overlay, doodles, confetti, buttons
  components/ui/      styled Radix slider
  features/editor/    StickerEditor (Fabric engine), editor page, tool dock, selection bar,
                      panels, die-cut border, export, undo/redo history
  features/elements/  built-in element artwork and catalog
  features/upload/    image file checks and loading, background removal
  styles/             Tailwind entry + Kawaii Kut theme
docs/superpowers/     design specs and implementation plans
```
