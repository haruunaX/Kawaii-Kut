# Kawaii Kut Sticker Editor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the Kawaii Kut logo and a Fabric.js sticker editor (built-in elements, freehand drawing, object-bound eraser, text, die-cut border) with PNG download and an in-browser "My Stickers" gallery.

**Architecture:** Pure logic (die-cut mask, history stack, storage, element catalog, file names) lives in small tested modules. A `useStickerEditor` hook owns the Fabric canvas and exposes commands; React panels call those commands. Export rasterizes the Fabric artboard, runs the die-cut on its alpha channel, and crops.

**Tech Stack:** React 19, TypeScript, Vite 8, Tailwind CSS v4, fabric 7.x, @erase2d/fabric 1.x, idb-keyval, Vitest + jsdom + fake-indexeddb.

**Spec:** `docs/superpowers/specs/2026-12-03-sticker-editor-design.md`

## Global Constraints

- Styling with Tailwind utility classes and the theme in `src/styles/global.css` (pink, pink-deep, mint, lavender, cream, ink, ink-soft, peel; font Fredoka). No separate component CSS files.
- Artboard is 512×512 logical px. Export renders at 2× (1024 scale).
- Border thickness at 512 scale: thin 8, medium 14 (default, on), thick 22.
- All built-in elements are original SVG made for Kawaii Kut; no copyrighted characters.
- No server, no accounts. Storage is IndexedDB via idb-keyval.
- Canvas element has `touch-action: none`; tool hit targets ≥ 40px on touch.
- Every commit and push uses the `git-identity` skill (author haruunaX, `Co-authored-by: meowtcha` trailer, push over SSH).
- `npm run build`, `npm run lint` and `npm test` pass before each commit.

## Review Focus

1. **Empty canvas** → Save and Download are disabled (with a hint) instead of producing an empty PNG/record. Test in Task 8.
2. **Artwork touching the artboard edge** → the border is not clipped: die-cut runs on a canvas padded by the border radius. Test in Task 2 (`dieCutMask` on a shape touching the edge keeps full ring).
3. **Erase, then reopen a saved sticker** → the erased holes come back exactly (erasure survives `toJSON`/`loadFromJSON`). Test in Task 5 (round-trip of an object carrying a `clipPath`) and manual check in Task 9.
4. **IndexedDB unavailable or full** (private mode, quota) → a friendly error toast, the editor keeps the work. Test in Task 4 (`saveSticker` rejects → caller gets `StorageError`).
5. **Text exported before Fredoka finishes loading** → export waits for `document.fonts.ready`. Covered in Task 8 export step.

---

### Task 1: Test setup, Logo, app shell

**Files:**
- Modify: `package.json` (add `test` script: `vitest run`), `vite.config.ts` (add `test: { environment: 'jsdom' }` via `/// <reference types="vitest/config" />`), `index.html` (`<title>Kawaii Kut</title>` stays), `public/favicon.svg`, `src/App.tsx`
- Create: `src/components/Logo.tsx`, `src/components/AppHeader.tsx`, `src/components/Logo.test.tsx`
- Delete: `src/components/StickerPreview.tsx`

**Interfaces:**
- Produces: `Logo({ size?: number; showWordmark?: boolean })`, `LogoMark({ size?: number })`; `type View = 'create' | 'gallery'`; `AppHeader({ view: View; onChange(v: View): void })`. `App` holds `view` state and renders `<EditorPage>` / `<GalleryPage>` (placeholders until Tasks 7/9).

- [ ] **Step 1:** `npm i -D vitest jsdom @testing-library/react fake-indexeddb` and `npm i fabric @erase2d/fabric idb-keyval`.
- [ ] **Step 2: Failing test** `Logo.test.tsx`: renders an `svg` with `role="img"` and `aria-label="Kawaii Kut"`; with `showWordmark` the text "Kawaii Kut" is in the document; without it, it isn't.
- [ ] **Step 3:** Run `npm test` → FAIL (module not found).
- [ ] **Step 4:** Implement `Logo.tsx`: an original SVG mark: pink (`#ffb7d5`) circle with thick white die-cut ring, soft shadow, kawaii face (two dot eyes, blush, small smile), peeling corner bottom-right (white/peel gradient), a small pair of scissors top-right. Wordmark "Kawaii Kut" in Fredoka 700, `text-pink-deep`. Write the same mark (no wordmark) to `public/favicon.svg`.
- [ ] **Step 5:** `AppHeader`: logo left, two pill buttons "Create" / "My Stickers" right, active pill `bg-pink-deep text-white`.
- [ ] **Step 6:** Run `npm test`, `npm run build`, `npm run lint` → all pass. Open `npm run dev` and look at the header at 375px and 1280px width.
- [ ] **Step 7:** Commit `feat: add Kawaii Kut logo and app shell`.

### Task 2: Die-cut mask and crop (pure)

**Files:**
- Create: `src/features/editor/dieCut.ts`, `src/features/editor/dieCut.test.ts`

**Interfaces:**
- Produces:
  - `dieCutMask(alpha: Uint8ClampedArray, width: number, height: number, radius: number): Uint8Array` returns a 0/1 mask (same size) of the border shape: dilate by `radius`, then close (dilate by `radius`, erode by `radius`) to merge nearby pieces, then fill enclosed holes. Input `alpha` is one byte per pixel; a pixel counts as solid when alpha ≥ 16.
  - `maskBounds(mask: Uint8Array, width: number, height: number): { x: number; y: number; w: number; h: number } | null` (null when empty).
  - `BORDER_SIZES = { thin: 8, medium: 14, thick: 22 } as const`; `type BorderSize = keyof typeof BORDER_SIZES`.

Algorithm note (not determined by tests): dilation by a disc of radius r using a separable distance approach is fine; simplest correct choice is a squared-Euclidean distance transform (Felzenszwalb, two 1-D passes) then threshold `d² ≤ r²`. Erode = dilate the inverse. Hole fill = flood fill from the image border over 0-pixels; any 0-pixel not reached becomes 1.

- [ ] **Step 1: Failing tests** in `dieCut.test.ts`:
  - `dilates a single pixel into a disc`: 41×41, one solid pixel at center, radius 5 → mask[center] = 1, pixel at distance 5 on x axis = 1, at distance 7 = 0.
  - `fills holes`: 40×40 ring (solid between radius 6 and 10 around center), radius 2 → center pixel = 1.
  - `merges close pieces`: two 4×4 squares 6px apart, radius 4 → pixel midway between them = 1.
  - `keeps pieces far apart separate`: two squares 60px apart in a 100px-wide image, radius 4 → midpoint = 0.
  - `edge artwork keeps full ring when padded`: solid pixel at (radius, radius) of a (2·radius+1)² image → all four corners within distance radius are 1 and mask has no 1 outside the image (array length unchanged).
  - `maskBounds` returns null for all-zero mask and `{x:2,y:3,w:4,h:5}` for a filled 4×5 rect at (2,3).
- [ ] **Step 2:** `npm test -- dieCut` → FAIL.
- [ ] **Step 3:** Implement as above.
- [ ] **Step 4:** `npm test -- dieCut` → PASS. Also add a quick perf sanity test: 1100×1100 input, radius 28, completes (no timeout at default 5 s).
- [ ] **Step 5:** Commit `feat: die-cut border mask with hole fill and crop bounds`.

### Task 3: Undo/redo history (pure)

**Files:**
- Create: `src/features/editor/history.ts`, `src/features/editor/history.test.ts`

**Interfaces:**
- Produces: `createHistory<T>(initial: T, limit = 50): History<T>` with `{ current(): T; push(state: T): void; undo(): T | null; redo(): T | null; canUndo(): boolean; canRedo(): boolean; reset(state: T): void }`.

- [ ] **Step 1: Failing tests:** push A,B → undo returns A, redo returns B; push after undo clears redo; undo at start returns null and `canUndo()` false; limit 3 keeps only last 3 states (4 pushes then 3 undos → third undo returns null); `reset` clears both stacks.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: undo/redo history stack`.

### Task 4: Sticker storage

**Files:**
- Create: `src/features/gallery/storage.ts`, `src/features/gallery/storage.test.ts`

**Interfaces:**
- Produces:
  - `type StickerRecord = { id: string; name: string; canvasJson: object; border: { enabled: boolean; size: BorderSize }; thumbnailDataUrl: string; createdAt: number; updatedAt: number }`
  - `listStickers(): Promise<StickerRecord[]>` (newest `updatedAt` first), `getSticker(id): Promise<StickerRecord | undefined>`, `saveSticker(input: Omit<StickerRecord, 'id'|'createdAt'|'updatedAt'> & { id?: string }): Promise<StickerRecord>` (new id via `crypto.randomUUID()` when no id; keeps `createdAt` on update), `deleteSticker(id): Promise<void>`, `nextDefaultName(): Promise<string>` → `"Sticker N"` where N = count + 1.
  - `class StorageError extends Error` thrown (wrapping the cause) when any idb call rejects.
- Uses one idb-keyval store: `createStore('kawaii-kut', 'stickers')`.

- [ ] **Step 1: Failing tests** (import `fake-indexeddb/auto` at top): save then get round-trips all fields; update keeps `createdAt`, bumps `updatedAt`; list order newest first; delete removes; `nextDefaultName()` is `"Sticker 1"` then `"Sticker 2"` after one save; when idb `set` is mocked to reject, `saveSticker` rejects with `StorageError`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat: IndexedDB sticker storage`.

### Task 5: Element catalog

**Files:**
- Create: `src/features/elements/catalog.ts`, `src/features/elements/svgs/*.ts` (one file per category exporting its elements), `src/features/elements/catalog.test.ts`

**Interfaces:**
- Produces: `type ElementCategory = 'faces' | 'animals' | 'food' | 'hearts-stars' | 'nature' | 'shapes'`; `CATEGORIES: { id: ElementCategory; label: string; emoji: string }[]` (labels: Faces, Animals, Food & Sweets, Hearts & Stars, Nature, Shapes & Bubbles); `type StickerElement = { id: string; category: ElementCategory; name: string; svg: string }`; `ELEMENTS: StickerElement[]`; `elementsBy(category): StickerElement[]`.

- [ ] **Step 1: Failing tests:** `ELEMENTS.length >= 30`; ids unique; every category has ≥ 4 elements; each `svg` parses with `DOMParser` as `image/svg+xml` with no `parsererror` and has a `viewBox`; no svg contains `<script` or `href="http`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Author ≥ 30 original SVGs (viewBox `0 0 100 100`, palette colors, ink `#3b2f4a` outlines ~3px, rounded joins): e.g. faces (happy, blush, wink, sleepy, star-eyes, crying-happy), animals (bunny, cat, bear, chick, frog, panda-style bear in original design), food (onigiri, boba tea, strawberry, donut, cupcake, ice cream), hearts & stars (heart, double heart, sparkle, star, shooting star), nature (cloud, rainbow, flower, leaf, sun, moon), shapes (speech bubble, thought bubble, badge, ribbon, burst "WOW").
- [ ] **Step 4:** Run → PASS. **Step 5:** Commit `feat: built-in kawaii element catalog`.

### Task 6: Editor engine hook

**Files:**
- Create: `src/features/editor/useStickerEditor.ts`, `src/features/editor/fileName.ts`, `src/features/editor/fileName.test.ts`

**Interfaces:**
- Consumes: `createHistory` (Task 3), `StickerElement` (Task 5).
- Produces: `type Tool = 'select' | 'draw' | 'erase' | 'text'`; `useStickerEditor(canvasEl: RefObject<HTMLCanvasElement>)` returning
  `{ ready; tool; setTool(t); brush: { color: string; size: number }; setBrush(p); addElement(el: StickerElement); addText(text?: string); selection: FabricObject | null; deleteSelected(); duplicateSelected(); flipSelected(); bringForward(); sendBackward(); undo(); redo(); canUndo; canRedo; clear(); isEmpty: boolean; dirty: boolean; markSaved(); toJSON(): object; loadJSON(json: object): Promise<void>; renderArtboard(scale: number): HTMLCanvasElement; onChange(cb: () => void): () => void }`.
  - `fileNameFor(name: string | undefined, now: Date): string` → `kawaii-kut-<slug>.png` (lowercase, non-alphanumerics → `-`, trimmed) or `kawaii-kut-YYYYMMDD-HHmmss.png` when name empty.
- Brush sizes: S 4, M 8, L 14, XL 24. Default brush color `#3b2f4a`, size M.

Approach notes:
- Fabric `Canvas` 512×512, `backgroundColor` transparent, `preserveObjectStacking: true`; scale to container with `setDimensions({width,height},{cssOnly:true})` on a `ResizeObserver`.
- Draw: `isDrawingMode = true`, `freeDrawingBrush = new PencilBrush(canvas)`. Erase: `freeDrawingBrush = new EraserBrush(canvas)` from `@erase2d/fabric`; mark every added object `erasable: true`.
- `addElement`: `loadSVGFromString` → `util.groupSVGElements`, scale to 160px wide, center, set active.
- `addText`: `IText` "cute!" Fredoka 48 `fill #ff7eb6`, enter editing.
- History: snapshot `canvas.toJSON()` on `object:added` / `object:modified` / `object:removed` / `path:created` / eraser `end`; suppress while `loadJSON` replays. Undo/redo = `loadFromJSON` of the snapshot.
- Keyboard: Delete/Backspace (not while editing text) → delete; Ctrl/Cmd+Z, Ctrl+Shift+Z / Ctrl+Y.

- [ ] **Step 1: Failing test** `fileName.test.ts`: `fileNameFor('My Bunny!', d)` → `kawaii-kut-my-bunny.png`; `fileNameFor('', new Date(2026,11,3,9,5,7))` → `kawaii-kut-20261203-090507.png`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement `fileName.ts` → PASS.
- [ ] **Step 4: Failing test** (jsdom can't render Fabric reliably, so test only serialization): an object with an eraser `clipPath` survives `toJSON` → `loadFromJSON` (Review Focus 3). Use `StaticCanvas` from `fabric/node` only if it runs in the test env; otherwise mark this a manual check in Task 9 and note it in the commit.
- [ ] **Step 5:** Implement the hook.
- [ ] **Step 6:** `npm test`, `npm run build`, `npm run lint` → pass. Commit `feat: Fabric sticker editor engine`.

### Task 7: Editor page UI and live preview

**Files:**
- Create: `src/features/editor/EditorPage.tsx`, `src/features/editor/ElementsPanel.tsx`, `src/features/editor/ToolsPanel.tsx`, `src/features/editor/ActionBar.tsx`, `src/features/editor/DieCutPreview.tsx`, `src/features/editor/exportSticker.ts`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useStickerEditor` (Task 6), `CATEGORIES`/`elementsBy` (Task 5), `dieCutMask`/`maskBounds`/`BORDER_SIZES` (Task 2).
- Produces: `exportSticker(editor, border: { enabled: boolean; size: BorderSize }, scale: number): Promise<HTMLCanvasElement | null>` — awaits `document.fonts.ready`, renders artboard at `scale` onto a canvas padded by `radius·scale` per side, builds mask from alpha, paints the mask white (preview adds `drop-shadow` via CSS only), draws artwork on top, crops to `maskBounds` + 12px margin; returns null when empty. `EditorPage({ initialSticker?: StickerRecord; onSaved(r): void; onDirtyChange(d: boolean): void })`.

- [ ] **Step 1:** Layout per spec: ≥ 1024px three columns (Elements 260px | canvas | Tools 260px) + bottom ActionBar; below 1024px canvas full width with a bottom tab bar (Elements | Draw | Tools) opening a panel under it. Checkerboard behind canvas (CSS conic-gradient using `peel`/white).
- [ ] **Step 2:** ElementsPanel: category chips + grid of element buttons (render svg via `data:` URL `<img>`), click → `addElement`.
- [ ] **Step 3:** ToolsPanel: tool buttons (Select, Draw, Erase, Text) with inline SVG icons; brush color swatches (ink, pink-deep, pink, mint, lavender, white, `#ffd56b`, `#7ec8ff`) + `<input type=color>`; size S/M/L/XL; selection actions (duplicate, flip, forward, backward, delete) enabled only with a selection; border toggle + Thin/Medium/Thick.
- [ ] **Step 4:** DieCutPreview: debounced 300 ms on `onChange`, calls `exportSticker(…, scale 0.5)` and shows the result with a soft shadow; shows "Add something cute!" when empty.
- [ ] **Step 5:** ActionBar: Undo, Redo, Clear (confirm), Save, Download (Task 8 wires the last two).
- [ ] **Step 6:** Manual check in `npm run dev` at 375px and 1280px: add 3 elements, move/rotate, draw, erase across two elements then move one (hole moves with it), undo/redo, page doesn't scroll while drawing, preview border merges pieces. Build + lint + test pass.
- [ ] **Step 7:** Commit `feat: sticker editor UI with live die-cut preview`.

### Task 8: Download and save

**Files:**
- Modify: `src/features/editor/ActionBar.tsx`, `src/features/editor/EditorPage.tsx`
- Create: `src/components/Toast.tsx`, `src/components/NameDialog.tsx`, `src/features/editor/actions.test.ts`, `src/features/editor/actions.ts`

**Interfaces:**
- Consumes: `exportSticker`, `fileNameFor`, `saveSticker`, `nextDefaultName`, `StorageError`.
- Produces: `canExport(isEmpty: boolean): boolean`; `buildRecordInput(args: { id?: string; name: string; json: object; border; thumbnail: HTMLCanvasElement }): Parameters<typeof saveSticker>[0]` (thumbnail as PNG data URL, scaled so the longest side is 256px). `useToast()` → `{ show(msg: string, kind?: 'info'|'error') }`.

- [ ] **Step 1: Failing tests** `actions.test.ts`: `canExport(true)` false; `buildRecordInput` keeps id/name/border and produces a `data:image/png` thumbnail ≤ 256px (mock canvas `toDataURL`).
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement → PASS.
- [ ] **Step 4:** Download: `exportSticker(scale 2)` → blob → `<a download={fileNameFor(name, new Date())}>`. Disabled + tooltip "Add something to your sticker first" when empty (Review Focus 1).
- [ ] **Step 5:** Save: new sticker → NameDialog (default `nextDefaultName()`); opened sticker → update in place, plus "Save as new" option. On success: toast "Saved to My Stickers ✨", `markSaved()`. On `StorageError`: error toast "Couldn't save — your browser storage may be full or blocked", work stays (Review Focus 4).
- [ ] **Step 6:** Manual check download PNG is transparent, cropped, border visible; save works. Build/lint/test pass.
- [ ] **Step 7:** Commit `feat: download PNG and save stickers`.

### Task 9: My Stickers gallery, reopen to edit, unsaved guard

**Files:**
- Create: `src/features/gallery/GalleryPage.tsx`
- Modify: `src/App.tsx`, `src/features/editor/EditorPage.tsx`

**Interfaces:**
- Consumes: `listStickers`, `deleteSticker`, `getSticker`, `exportSticker`, editor `loadJSON`.
- Produces: `GalleryPage({ onEdit(record: StickerRecord): void; onCreate(): void })`.

- [ ] **Step 1:** Grid of cards (square, cream bg, thumbnail centered, name, updated date), actions Edit / Download / Delete (confirm). Empty state with LogoMark and "Make your first sticker" → `onCreate`.
- [ ] **Step 2:** Download from gallery: load JSON into an offscreen `StaticCanvas` 512×512, run the same export at scale 2.
- [ ] **Step 3:** Edit → App switches to editor with `initialSticker`; editor `loadJSON` and restores border settings; history reset.
- [ ] **Step 4:** Unsaved guard: switching view with `dirty` asks "You have unsaved changes. Leave anyway?"; `beforeunload` warning when dirty.
- [ ] **Step 5:** Manual check: save a sticker with an erased element, reopen → erasure intact, edit, save updates same card; delete works; reload page → stickers persist.
- [ ] **Step 6:** Build/lint/test pass. Commit `feat: My Stickers gallery with reopen and edit`.

### Task 10: Docs and ship

**Files:**
- Modify: `README.md` (logo image `public/favicon.svg` at top, features list as built, how saving works)

- [ ] **Step 1:** Update README.
- [ ] **Step 2:** Full check: `npm test`, `npm run build`, `npm run lint` all pass.
- [ ] **Step 3:** Commit `docs: update README for sticker editor` and push `main` per git-identity skill; confirm `git ls-remote origin` shows the new HEAD.
