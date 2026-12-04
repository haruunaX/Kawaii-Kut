# Kawaii Kut: logo + sticker editor design

Date: 2026-12-03
Status: draft (awaiting approval)

## Intent

Kawaii Kut is a web app where people make cute stickers. A sticker is built on a canvas from
**ready-made elements** that ship with the app, and/or **custom freehand drawing**. The finished
sticker gets a white **die-cut border** around its silhouette so it looks like a real sticker.
When done, the user can **download** it or **save** it to an in-app collection ("My Stickers").

The app also needs a proper **logo** to replace the current placeholder.

## Decided by the user

- Name: Kawaii Kut. Stack: React + TypeScript + Vite + **Tailwind CSS** (already in the repo).
- Users can build stickers from built-in elements **and** draw their own custom ones.
- Finished stickers can be **downloaded** or **saved**.
- Editor engine: **Fabric.js** (approach A below).
- Every commit/push uses the `git-identity` skill (haruunaX author, meowtcha co-author, SSH).

## Goals

1. A logo that fits the kawaii/pastel brand, used in the header, favicon and README.
2. A sticker editor with:
   - an element library (built-in cute elements, grouped in categories)
   - freehand drawing (brush color, brush size, eraser)
   - text (Fredoka font, palette colors) (*builder's call: small and expected in a sticker maker*)
   - object handling: select, move, resize, rotate, delete, duplicate, flip, layer up/down
   - undo / redo, clear canvas
   - die-cut white border: on/off and thickness (thin / medium / thick)
3. Download as a transparent PNG with the die-cut border applied.
4. Save to "My Stickers" (browser storage). Saved stickers can be reopened **and edited**,
   downloaded again, or deleted.
5. Works with mouse and touch (phones and tablets).

## Non-goals (this round)

- Accounts, cloud sync, sharing links, a server of any kind.
- Photo upload and background removal (good next feature, not now).
- Exporting straight to WhatsApp/Telegram sticker packs, or printable multi-sticker sheets.
- User-uploaded element packs.

## Anti-goals (would make this a failure even if it "works")

- Feels clunky on a phone (tiny handles, page scrolls while drawing).
- Saved stickers that can't be edited again (flattened images only).
- Off-brand look (default Fabric/grey UI); everything should feel pastel and cute.
- Using copyrighted characters or another app's art for the built-in elements: all elements are
  original, made for Kawaii Kut.

## Approaches considered

- **A. Fabric.js (chosen).** Built-in selection/transform handles, layering, free-drawing mode,
  and JSON serialization (lets saved stickers be re-edited). Cost: ~300 KB dependency.
- **B. React-Konva.** More React-native, but freehand drawing, erasing and its undo must be
  hand-built. More code for the same result.
- **C. Hand-built SVG editor.** No dependency, but select/resize/rotate handles, touch and drawing
  from scratch is a lot of work and likely to feel clunky on phones.

## Design

### Screens

One page app with two views, switched from the header (no router needed: *builder's call*):

```
┌──────────────────────────────────────────────┐
│ [logo] Kawaii Kut        [Create] [My Stickers]│
├──────────┬──────────────────────┬────────────┤
│ Elements │                      │ Tools       │
│ (tabs:   │     canvas (square)  │ select/draw │
│ faces,   │   with checkerboard  │ erase/text  │
│ animals, │     transparency     │ brush/color │
│ food,    │                      │ border opts │
│ ...)     │                      │ layer btns  │
├──────────┴──────────────────────┴────────────┤
│  undo  redo  clear        [Save] [Download]  │
└──────────────────────────────────────────────┘
```

On narrow screens the side panels become a bottom tab bar/drawer (Elements | Draw | Tools)
under the canvas, and the canvas fills the width.

**My Stickers:** grid of saved sticker thumbnails (with border applied), each with Edit,
Download, Delete. Empty state invites the user to make their first sticker.

### Canvas

- Fixed logical artboard of 512×512, scaled to fit the available space (CSS scaling plus Fabric
  zoom), transparent background shown with a soft checkerboard.
- Leave a margin inside the artboard so the die-cut border never gets clipped at the edge
  (export canvas is padded by the border thickness).

### Element library

- Original SVG elements bundled with the app (no network fetch), at least ~30 to start across
  categories: Faces/Expressions, Animals, Food & Sweets, Hearts & Stars, Nature, Shapes &
  Bubbles (speech bubbles, badges).
- Tap/click adds the element to the canvas center; drag-and-drop onto the canvas is a nice-to-have.
- Elements are added as Fabric groups from SVG so they scale cleanly; color recolor is a
  nice-to-have, not required.

### Drawing

- Brush tool: Fabric `PencilBrush`, color from the brand palette plus a custom color picker,
  sizes S/M/L/XL.
- Eraser (**user chose: erase belongs to the object**): erasing cuts into the objects under the
  stroke, and the hole moves, scales and rotates with each object afterwards. Eraser strokes are
  never selectable on their own. Objects added later on top are not affected. Built with
  `@erase2d/fabric` (EraserBrush, Fabric >= 6), which stores erasure as a clip path on each
  object, so it round-trips through the saved JSON and reopen-and-edit. Each erase stroke is one
  undoable step.
- While drawing, the page must not scroll (touch-action: none on the canvas).
- Each finished stroke is a normal object: it can be selected, moved and deleted like elements.

### Die-cut border

- Computed at render time from the artwork's alpha: rasterize the sticker, then "dilate" the
  silhouette (draw the alpha mask offset around a circle of radius = thickness, fill white),
  and draw the artwork on top. Optional soft drop shadow in the preview only.
- **Shape (builder's call):** one continuous outline around the whole sticker, like a real
  die-cut sticker. Separate pieces that are close together merge into one shape (a "closing"
  step after dilation), and holes inside the shape (e.g. inside a donut) are filled white.
  Pieces far apart (more than ~2× the border thickness) may still get their own outlines.
- Thickness: thin 8px / medium 14px / thick 22px at 512 scale; on by default (medium).
- A live preview (small, updates shortly after edits) shows how the sticker will look cut out.

### Export / download

- PNG, transparent background, rendered at 2× the artboard (1024 scale), border applied.
- **Cropped (builder's call):** the PNG is trimmed to the sticker's outline plus a small
  transparent margin, so a small sticker isn't lost in a big empty square. Thumbnails are
  cropped the same way and centered in square gallery cards.
- File name: `kawaii-kut-<sticker name or timestamp>.png`.

### Save / My Stickers

- Storage: IndexedDB via `idb-keyval` (localStorage is too small for thumbnails).
- Record: `{ id, name, canvasJson, borderSettings, thumbnailDataUrl, createdAt, updatedAt }`.
- Save from the editor: first save asks for a name (defaults to "Sticker N"); saving an opened
  sticker updates it, with a "Save as new" option.
- Edit from gallery loads the JSON back into the editor.
- Leaving the editor with unsaved changes asks for confirmation.

### Logo

- An original mark: a round pink sticker with a thick white die-cut border, a small kawaii face,
  a peeling corner, and a tiny pair of scissors; next to a "Kawaii Kut" wordmark in Fredoka
  (bold, pink-deep).
- Delivered as SVG: `src/components/Logo.tsx` (mark + wordmark, sizes) and `public/favicon.svg`
  (mark only). Also referenced at the top of the README.

### Code structure (builder may adjust)

```
src/
  components/        Logo, Button, header/nav, modal
  features/editor/   EditorPage, useFabricCanvas, tools, history (undo/redo), dieCut, export
  features/elements/ element SVG sources + category index
  features/gallery/  MyStickersPage, storage (idb)
  styles/            Tailwind theme
```

## Testing

- Vitest for pure logic: undo/redo history stack, storage layer (with fake IndexedDB), die-cut
  helper math, file-name helper.
- Manual check in the browser (desktop + mobile viewport): add elements, draw, erase, undo,
  save, reopen, download.
- `npm run build` and `npm run lint` pass before each push.

## Left to the builder

Exact element artwork and count beyond the minimum, panel styling details, icon set for tool
buttons (inline SVG or a small icon library like lucide-react), state management approach
(React state + refs is enough), keyboard shortcuts (Delete, Ctrl+Z/Y are nice-to-haves).
