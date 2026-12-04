# Kawaii Kut Cute Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Kawaii Kut cute, dense and lively: new palette and chunky kawaii style, custom icons, brush-size slider, photo upload with on-device background removal, mascot/motion/confetti, a loading screen, and no My Stickers.

**Architecture:** The Fabric `StickerEditor` engine stays; it gains a numeric brush size, image objects (add + in-place source swap) and pop-in animation. New self-contained modules (icons, upload/background removal, motion/loader) are built in parallel against fixed interfaces, then the editor page is re-laid-out around a floating tool dock and a selection bar.

**Tech Stack:** React 19, TypeScript, Vite 8, Tailwind v4, Fabric 7 + @erase2d/fabric, Radix UI (slider, tooltip, dialog, toggle-group), Motion (`motion`), canvas-confetti, @imgly/background-removal, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-04-cute-redesign-design.md`

## Global Constraints

- Palette tokens (in `src/styles/global.css` `@theme`): `cream #FFF4F8`, `ink #4A3540` (cocoa), `ink-soft #8E7385`, `pink #FF8FB8`, `pink-deep #F2669B`, `lavender #C8B6FF`, `mint #A8E6CF`, `sky #9ED8F5`, `butter #FFE38A`, `peach #FFC4A3`, `peel #F3E6EE`; `--shadow-chunky: 0 4px 0 #4A3540`; `--shadow-chunky-sm: 0 2px 0 #4A3540`; `--font-display: 'Mochiy Pop One'`.
- Style: 2px cocoa outlines on cards/controls, chunky offset shadow that presses on click, radii 16–28px, pill controls, touch targets ≥ 40px, cocoa text on light backgrounds (WCAG AA).
- Drawing swatches (exact, in order): `#4A3540 #FFFFFF #FF8FB8 #F2669B #FFC4A3 #FFE38A #A8E6CF #9ED8F5 #C8B6FF #B08CFF #9BCB7F #FF6B81` + custom picker.
- Brush size 2–48 px (default 8); eraser uses the same size ×1.5.
- Photo uploads: only PNG, JPEG, WebP, GIF and SVG (everything else refused); refuse files > 10 MB (10 * 1024 * 1024 bytes) or > 8000 px on either side; long side > 1600px is scaled down to 1600; SVG rasterized via `<img>` (1024px when it has no size); added at 60% of the 512 artboard width (307px).
- No emoji or stock icon sets in the UI; only the custom Kawaii Kut icon set (24px grid, 2px cocoa stroke, one pastel fill accent).
- All motion is disabled when `prefers-reduced-motion: reduce`.
- Loading screen: at least 1200 ms, at most 3000 ms.
- Images never leave the device; only the img.ly model/wasm is fetched (lazy, first use).
- Every commit and push uses the `git-identity` skill. `npm test`, `npm run build`, `npm run lint` pass before each commit.

## Review Focus

1. **Huge photo** → over 10 MB or 8000 px is refused with a toast; 6000×4000 is scaled to 1600 on the long side. Test in Task 3 (`checkImageLimits`, `fitWithin`).
2. **Non-image or broken file dropped/pasted** → friendly toast, nothing added, no crash. Test in Task 3 (`isSupportedImage`, `loadImageFile` rejects with `UploadError`).
3. **Background removal fails (offline, CDN blocked)** → toast, photo unchanged, no undo step. Test in Task 2 (`replaceImageSource` not called when the remover rejects) and Task 3 (`removeBackground` wraps errors).
4. **Undo after Remove background** → the original photo comes back, erasing intact. Test in Task 2.
5. **Ctrl/Cmd+V while typing text** → pastes text into the text, not an image onto the canvas. Test in Task 7 (`shouldHandlePaste`).

---

### Task 1: Theme, dependencies, remove My Stickers (lead, sequential)

**Files:**
- Modify: `package.json` (add `@radix-ui/react-slider @radix-ui/react-tooltip @radix-ui/react-dialog @radix-ui/react-toggle-group motion canvas-confetti @imgly/background-removal`, dev `@types/canvas-confetti`; remove `idb-keyval fake-indexeddb`), `src/styles/global.css`, `index.html` (Mochiy Pop One font link), `src/App.tsx`, `src/features/editor/EditorPage.tsx`
- Delete: `src/features/gallery/*`, `src/components/NameDialog.tsx(+test)`, `src/components/AppHeader.tsx`, `src/features/editor/actions.ts(+test)`

- [ ] Step 1: Install/remove deps; update theme tokens per Global Constraints (`--color-sky`, `--color-butter`, `--color-peach` new; existing names keep their meaning with new values).
- [ ] Step 2: Delete gallery/save code; EditorPage loses Save + NameDialog; App renders only the editor (header becomes part of Task 7). Keep the beforeunload warning when the canvas is not empty.
- [ ] Step 3: `npx tsc -b`, `npm test`, `npm run lint`, `npm run build` → all pass (deleted tests gone). Commit `refactor: new kawaii palette and remove My Stickers`.

### Task 2: Engine: numeric brush, images, pop-in (lead, sequential)

**Files:** Modify `src/features/editor/StickerEditor.ts`, `StickerEditor.test.ts`; update `ToolsPanel.tsx` minimally so it compiles (Task 6 rewrites it).

**Interfaces (Produces):**
- `export const BRUSH_MIN = 2, BRUSH_MAX = 48`; `EditorState.brushSize: number` (default 8); `setBrush(patch: { color?: string; size?: number })` clamps size to [2, 48].
- `addImage(src: string): Promise<FabricImage>` — adds an erasable image scaled to 307px wide, centered with jitter, selected, one undo step; marks it `kkPhoto: true` (kept in serialization via `STICKER_PROPS`).
- `selectedPhoto(): FabricImage | null` — the active object if it is a photo; `EditorState.selectionIsPhoto: boolean`.
- `replaceImageSource(img: FabricImage, src: string): Promise<void>` — swaps pixels in place (keeps left/top/scale/angle/flip and eraser clipPath), one undo step.
- `setMotion(enabled: boolean)`; when enabled, newly added objects pop in (scale from 0.2 to their scale, 350 ms, elastic-out); disabled = instant.

- [ ] Step 1: Failing tests in `StickerEditor.test.ts`: `setBrush({ size: 100 })` → `brushSize === 48`, `size: 0` → 2; `addImage(dataUrl)` (a 4×2 PNG data URL generated in-test with the canvas mock, or a tiny inline base64 PNG) → one object, `kkPhoto` true, width×scaleX ≈ 307, `canUndo` true; `replaceImageSource` keeps `left/top/angle` and `clipPath`, adds exactly one undo step, and `undo()` restores the original `src` (Review Focus 4).
- [ ] Step 2: Run → FAIL. Step 3: Implement. Step 4: Run → PASS (full suite).
- [ ] Step 5: Commit `feat: numeric brush size, photo objects and pop-in in the editor engine`.

### Task 3: Upload + background removal module (agent B, parallel with Tasks 4–5)

**Files:** Create `src/features/upload/imageFile.ts`, `imageFile.test.ts`, `backgroundRemoval.ts`, `backgroundRemoval.test.ts`

**Interfaces (Produces):**
- `export const MAX_IMAGE_SIDE = 1600, MAX_FILE_BYTES = 10 * 1024 * 1024, MAX_SOURCE_SIDE = 8000`; `class UploadError extends Error` with `reason: 'type' | 'file-size' | 'dimensions' | 'decode'`.
- `isSupportedImage(file: File): boolean` — `image/png|jpeg|webp|gif|svg+xml` (also `.svg` name with empty type).
- `checkImageLimits(bytes: number, width: number, height: number): UploadError['reason'] | null`.
- `ACCEPT_ATTR = 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml,.svg'` for the file input.
- `fitWithin(w: number, h: number, max: number): { width: number; height: number }` — never upscales, keeps ratio, rounds.
- `loadImageFile(file: File, max = MAX_IMAGE_SIDE): Promise<string>` — PNG data URL (downscaled); rejects `UploadError` for unsupported or undecodable files.
- `imageFromClipboard(e: ClipboardEvent): File | null`, `imageFromDrop(e: DragEvent): File | null`.
- `removeBackground(src: string, onProgress?: (fraction: number) => void): Promise<string>` — lazy `import('@imgly/background-removal')`, model `isnet_quint8` (small), returns PNG data URL; aggregates the library's per-asset progress into 0..1; wraps any failure in `BackgroundRemovalError`.

- [ ] Tests (write first, watch fail): `fitWithin(6000,4000,1600)` → `{1600,1067}`; `fitWithin(800,600,1600)` → `{800,600}`; `isSupportedImage` true for png/jpeg/webp/gif/svg, false for `text/plain`, `application/pdf`, `image/bmp`, `image/heic`; `checkImageLimits(11*1024*1024, 100, 100)` → `'file-size'`, `(1000, 9000, 100)` → `'dimensions'`, `(1000, 8000, 8000)` → null; `loadImageFile` rejects `UploadError` reason `'type'` for a text file and `'file-size'` for an 11 MB png-typed blob; `removeBackground` with the library mocked (`vi.mock('@imgly/background-removal')`) resolves to a data URL, reports progress ending at 1, and rejects `BackgroundRemovalError` when the mock throws.
- [ ] Verify `npx vitest run upload`, tsc, lint. No git (lead commits).

### Task 4: Custom icon set (agent A, parallel)

**Files:** Create `src/components/icons/index.tsx`, `src/components/icons/icons.test.tsx`

**Interfaces (Produces):** each `export function XIcon(props: { size?: number; className?: string; title?: string })` rendering one inline SVG (`viewBox 0 0 24 24`, `aria-hidden` unless `title`): `SelectIcon DrawIcon EraseIcon TextIcon PhotoIcon UndoIcon RedoIcon ClearIcon DownloadIcon DuplicateIcon FlipIcon ForwardIcon BackwardIcon DeleteIcon MagicIcon BorderIcon SparkleIcon HeartIcon` and category icons `FacesIcon AnimalsIcon FoodIcon HeartsStarsIcon NatureIcon ShapesIcon`; plus `CATEGORY_ICONS: Record<ElementCategory, (p) => JSX.Element>`.
- Style: rounded caps/joins, 2px `#4A3540` strokes, one pastel fill accent (palette), cute details (tiny blush/eyes on some), consistent optical size.

- [ ] Test first: every exported icon renders an `svg` with `viewBox="0 0 24 24"`; `title` gives `role="img"` + accessible name; `CATEGORY_ICONS` has all six categories. Verify tsc/lint; render a contact sheet screenshot (headless Chrome) and fix anything that looks off. No git.

### Task 5: Motion, mascot, loader, confetti (agent C, parallel)

**Files:** Create `src/components/motion/useMotionOK.ts`, `Mascot.tsx`, `LoadingScreen.tsx`, `ProgressOverlay.tsx`, `FloatingDoodles.tsx`, `celebrate.ts`, `PressButton.tsx`, tests `LoadingScreen.test.tsx`, `PressButton.test.tsx`

**Interfaces (Produces):**
- `useMotionOK(): boolean` — false when `prefers-reduced-motion: reduce`.
- `type MascotMood = 'idle' | 'hop' | 'cheer' | 'think'`; `Mascot({ mood, size = 44 }: { mood: MascotMood; size?: number })` — Kutie (logo face) blinks every few seconds; `hop`/`cheer` play once (parent resets mood).
- `LoadingScreen({ ready, onDone }: { ready: boolean; onDone: () => void })` — full screen; dotted cut line draws around Kutie, scissors travel along it, sparkles, text "Cutting the cute…"; calls `onDone` once `ready` and ≥1200 ms elapsed, or at 3000 ms regardless; fades out.
- `ProgressOverlay({ open, label, progress }: { open: boolean; label: string; progress: number | null })` — modal card with Kutie + scissors and a candy progress bar (indeterminate when null).
- `FloatingDoodles()` — fixed, pointer-events-none background of slowly drifting hearts/stars/clouds (static when reduced motion).
- `celebrate(origin?: { x: number; y: number }): void` — canvas-confetti burst with heart/star shapes in palette colors; no-op when reduced motion.
- `PressButton(props: ButtonHTMLAttributes & { variant?: 'primary' | 'soft' | 'ghost'; size?: 'sm' | 'md' | 'lg' })` — chunky kawaii button: 2px cocoa border, `shadow-chunky`, presses (translateY 2–4px, shadow shrinks) on active, spring scale via Motion; `primary` = pink-deep/white text, `soft` = white, `ghost` = transparent.

- [ ] Tests first: LoadingScreen calls `onDone` at ≥1200 ms when ready immediately (fake timers), and at 3000 ms when never ready; PressButton renders variant classes and forwards `onClick`/`disabled`. Verify tsc/lint/vitest. No git.

### Task 6: Panels: elements rail and brush/border tools (agents D and E, parallel, after Tasks 1–5)

**Agent D files:** Modify `src/features/editor/ElementsPanel.tsx(+test)`, `src/features/elements/svgs/shared.ts` (recolor `C` to the new palette).
- `ElementsPanel({ onPick, onAddPhoto }: { onPick: (el: StickerElement) => void; onAddPhoto: () => void })` — vertical icon rail (CATEGORY_ICONS + tooltips via Radix Tooltip) beside a dense element grid (4 cols desktop), "Add photo" tile at the top of the grid; tiles wiggle on hover (Motion).
- Test: rail switches category; clicking a tile calls onPick; "Add photo" calls onAddPhoto.

**Agent E files:** Rewrite `src/features/editor/ToolsPanel.tsx`, create `ToolsPanel.test.tsx`; restyle `DieCutPreview.tsx`.
- `ToolsPanel({ editor, state, border, onBorderChange })` — sections: Brush (Radix Slider 2–48 bound to `state.brushSize`/`editor.setBrush({size})`, live dot preview in current color, value label), Colors (12 swatches + custom), Die-cut border (toggle + Thin/Medium/Thick via Radix ToggleGroup). Tools and selection actions move out (Task 7).
- Test: slider keyboard ArrowRight raises size by 1 (calls setBrush with 9 from 8); swatch click calls applyColor; border toggle calls onBorderChange.

### Task 7: Layout, dock, selection bar, header, upload wiring (lead, parallel with Task 6)

**Files:** Create `src/features/editor/ToolDock.tsx`, `SelectionBar.tsx`, `AppHeader.tsx` (new), `paste.ts(+test)`; modify `EditorPage.tsx`, `App.tsx`, `useStickerEditor.ts`; delete `ActionBar.tsx`.

**Interfaces:** `shouldHandlePaste({ target, editingText }): boolean` (false while editing text or in form fields).

- [ ] Test first: `shouldHandlePaste` false when editing text / input focused, true otherwise.
- [ ] Layout per spec sketch: header (logo + Mascot + big Download PressButton), rail+grid | canvas (fills height, ToolDock floating at bottom) | tools column (preview + ToolsPanel); phones: canvas, dock, bottom sheet tabs.
- [ ] ToolDock: Select, Draw, Erase, Text, Photo · Undo, Redo, Clear (Radix Dialog confirm), custom icons + tooltips.
- [ ] SelectionBar: floats above the selected object (positioned from `getBoundingRect` → CSS px), actions Duplicate, Flip, Forward, Backward, Delete, and Remove background (photos only) → ProgressOverlay with progress → `replaceImageSource`; errors → toast, photo unchanged.
- [ ] Upload: hidden file input, drop onto canvas, paste; `loadImageFile` → `editor.addImage`; errors → toast. Mascot hops on add, cheers + `celebrate()` on download. LoadingScreen on start (ready = editor mounted && `document.fonts.ready`). FloatingDoodles behind. `editor.setMotion(useMotionOK())`.
- [ ] Verify all checks; commit `feat: cute redesign layout, photo upload and motion` (includes Tasks 3–6 files).

### Task 8: Browser check, review, README, push (lead)

- [ ] Playwright (local Chrome, scratch dir): loading screen visible then gone; add element (pop-in); slider sizes draw different widths; upload PNG + JPEG; Remove background on a photo (real model download, allow up to 120 s); download triggers confetti + file; 390px phone layout; zero console errors. Fix issues (each with a failing test first).
- [ ] Final whole-branch review (fresh reviewer, most capable model) → fix Critical/Important.
- [ ] README: new features, AGPL note for background removal; commit and push `main` via git-identity.
