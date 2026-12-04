# Kawaii Kut round 2: cute redesign, photo upload, motion

Date: 2026-12-04
Status: draft (awaiting approval)
Builds on: `2026-12-03-sticker-editor-design.md` (editor engine, elements, die-cut, export stay)

## Intent

The first version works but looks plain, has a lot of empty space, and keeps a "My Stickers"
gallery that the user doesn't want (no backend). This round makes Kawaii Kut feel **cute,
premium and alive**, lets people **add their own pictures** (with an optional automatic
background cutout), and replaces the S/M/L/XL brush buttons with a **draggable size slider**.

## Decided by the user

1. Cuter color palette (app look and drawing colors).
2. Brush size is a draggable slider ("like a volume control"), not S/M/L/XL.
3. Remove the My Stickers part (gallery and Save). No backend.
4. Cuter, denser layout with less empty space, benchmarked on real kawaii designs.
5. Upload images onto the sticker, with **both**: keep the image as is (erase by hand) **and** an
   automatic "Remove background" button.
6. Background removal: **img.ly `@imgly/background-removal`** (approach A; user: "do what you
   think is best"). AGPL license: fine for a personal/portfolio project; revisit before selling.
7. Something **moving and fun**, and a **cute loading screen**.
8. **No obvious/default icons.** Use components from well-known libraries suited to the app;
   icons are custom-made for Kawaii Kut (or premium ones), never default sets.
9. Every commit and push uses the `git-identity` skill.

## Research basis

- Kawaii UI rules (DaisyUI trend guide): pastel base + candy-bright accents, thick dark
  cocoa outlines, pill controls, 1–2rem radii, rounded display font, sparkles/hearts/clouds at
  the edges, squishy presses and little hops; essential actions large and clear.
- "Cute-alism" (Vistaprint trends): kawaii details with chunky, bold structure (hard offset
  shadows, thick borders), which reads more premium than flat pastel.
- Sticker apps (Sticker Maker, Mochi): upload + background removal + outline is the core loop.

## Goals

1. **New palette + visual style** (theme tokens in `global.css`):
   - Background blush cream `#FFF4F8`; surfaces white; outline/ink **cocoa** `#4A3540`;
     soft text `#8E7385`.
   - Candy pink `#FF8FB8` (primary) / deep `#F2669B`; lavender `#C8B6FF`; mint `#A8E6CF`;
     sky `#9ED8F5`; butter `#FFE38A`; peach `#FFC4A3`.
   - Style: 2px cocoa outlines on cards and controls, **hard offset shadow** (`0 4px 0` cocoa)
     on buttons and cards that "presses" down on click, radii 16–28px, pill controls.
   - Fonts: **Fredoka** for UI and text tool (already used); **Mochiy Pop One** (Google Fonts,
     OFL) for the wordmark and big headings only (*builder's call, from the research list*).
   - Drawing palette: 12 cute swatches (cocoa, white, candy pink, deep pink, peach, butter,
     mint, sky, lavender, lilac `#B08CFF`, matcha `#9BCB7F`, cherry `#FF6B81`) + custom picker.
   - Built-in element artwork keeps its look but its colors move to the new palette.
2. **Brush size slider**: draggable, 2–48px, live round preview dot that shows the real size and
   color; also shown on the eraser. Keyboard arrows work. Built on **Radix UI Slider**.
3. **Remove My Stickers**: delete the gallery page, storage, Save button and name dialog. The
   header loses its tabs. **Download** is the main action. Keep the "leave page?" warning when
   the canvas has content.
4. **Denser, cuter layout** (desktop):
   ```
   ┌ header: logo + mascot ··································· [Download ✦] ┐
   │┌rail┐┌ elements grid ┐ ┌──────── canvas (fills height) ───────┐ ┌ tools ┐│
   ││ 🐰 ││ ▢ ▢ ▢        │ │                                       │ │brush  ││
   ││ 🍩 ││ ▢ ▢ ▢        │ │                                       │ │slider ││
   ││ ♡  ││ ▢ ▢ ▢        │ │                                       │ │colors ││
   ││ ☁  ││ ▢ ▢ ▢        │ │   floating tool dock (pill) inside    │ │border ││
   ││ 💬 ││ [+ photo]    │ │   canvas bottom: select draw erase    │ │preview││
   │└────┘└──────────────┘ │   text photo · undo redo · clear      │ └───────┘│
   └───────────────────────┴───────────────────────────────────────┴──────────┘
   ```
   - Category **icon rail** (custom icons) next to the element grid; the canvas grows to the
     available height; panels match the canvas height (no empty columns).
   - The main tools live in a **floating pill dock** over the canvas bottom (like design apps),
     so the side panels only hold settings.
   - Selection actions appear in a small **floating bar above the selected object**
     (duplicate, flip, forward, back, delete, and "Remove background" for photos).
   - Phones: canvas on top, the dock under it, and a bottom sheet with tabs
     (Elements / Brush & colors / Preview).
5. **Photo upload**:
   - "Add photo" button (in the element panel and the dock), **drag & drop** onto the canvas,
     and **paste** (Ctrl/Cmd+V) of an image.
   - **Only images are accepted (user):** PNG, JPEG, WebP, GIF (first frame) and **SVG**. Anything
     else is refused with a friendly toast. The file picker only offers these types.
   - **Size limits (user asked for a limit):** files over **10 MB** or larger than **8000 px** on
     either side are refused with a friendly message ("That picture is too big — max 10 MB and
     8000 px"). Accepted images over 1600px on the long side are scaled down to 1600 before adding.
   - SVGs are turned into a picture (rasterized through an `<img>`, so scripts inside never run);
     SVGs without a size are drawn at 1024px.
   - Added at ~60% of the artboard width, centered, selected, erasable.
   - Broken files → friendly toast.
   - **Remove background** (selected photo): runs `@imgly/background-removal` (small model,
     loaded lazily on first use), replaces that image's pixels in place (same position, size,
     rotation), one undo step. **Hand-erasing is kept (builder's call):** the model runs on the
     photo's original pixels, and any erasing already done (stored as the object's eraser clip)
     stays on top, so the user's work is never thrown away. The cutout has the same pixel size as
     the original, so the erased areas line up. First use shows the cute loader with download progress
     ("Getting the scissors ready… 42%"). Images never leave the device (only the model is
     fetched, from img.ly's CDN). Failure → toast, image unchanged.
6. **Motion and fun** (all respect `prefers-reduced-motion`), built with **Motion**
   (motion.dev, formerly Framer Motion):
   - **Mascot "Kutie"** (the logo face) in the header: blinks, hops when you add something,
     cheers when you download.
   - Squishy button presses (spring scale + offset shadow press); element tiles wiggle on hover.
   - New objects **pop in** on the canvas (scale 0 → 1 with a bounce, via Fabric animation).
   - **Confetti/sparkle burst** on download (`canvas-confetti`, in palette colors, heart/star shapes).
   - Slow-floating doodles (hearts, stars, clouds) in the page background behind the panels.
7. **Cute loading screen**: on app start, a full-screen blush screen where Kutie gets "cut out"
   (a dotted line draws around it, tiny scissors snip along it), sparkles pop, "Cutting the
   cute…" text; shown until fonts and the editor are ready, at least ~1.2 s, at most ~3 s.
   The same loader (as an overlay card with a progress bar) is used for background removal.
8. **Icons**: a custom Kawaii Kut icon set (inline SVG React components): rounded shapes,
   2px cocoa strokes, one pastel fill accent each, consistent 24px grid. Needed: select, draw,
   erase, text, photo, undo, redo, clear, download, duplicate, flip, forward, backward, delete,
   magic/remove-background, border, category icons (faces, animals, food, hearts & stars,
   nature, shapes). No emoji or stock icon sets in the UI.
9. **Components**: built on well-known, accessible primitives styled to the kawaii look:
   **Radix UI** (Slider, Tooltip, Toggle Group, Dialog for confirms) and **Motion** for
   animation; toasts keep the existing component, restyled. (*Builder's call: Radix is the
   base used by shadcn/ui, the best-known component system for React + Tailwind.*)

## Non-goals

- Saving stickers, galleries, accounts, any backend.
- Auto-saving the current draft (could come later).
- Exporting to WhatsApp/Telegram packs or print sheets.
- Commercial licensing for background removal (AGPL accepted for now).

## Anti-goals

- Default/obvious icons, emoji as UI icons, or generic grey controls.
- Motion that gets in the way: animations must never block clicks or drawing, and the loading
  screen never shows longer than needed (max ~3 s on start).
- A cramped UI: denser is good, but touch targets stay ≥ 40px and text stays readable
  (cocoa text on light backgrounds meets WCAG AA).
- Sending the user's photos anywhere.

## Approaches considered (background removal)

- **A. img.ly background-removal (chosen).** Best cutouts for any subject, simplest; ~40 MB
  model; AGPL license.
- **B. BRIA RMBG-1.4 via Transformers.js.** Similar quality and size; non-commercial-only model license.
- **C. Portrait model (e.g. MODNet) via Transformers.js.** Permissive license, but trained on
  people, poor on pets/food/objects.

## Existing pieces kept

Fabric editor engine (`StickerEditor`), undo/redo, die-cut border + export/crop, eraser,
element catalog (recolored), keyboard shortcuts, toast, download with file name.

## Testing

- Unit tests (Vitest): image upload helpers (file type check, downscale size math), the
  background-removal step replacing an image in place (with the remover mocked), slider ↔
  brush size wiring, removal of gallery/save code (no dead imports), reduced-motion switch.
- Browser check (Playwright with local Chrome, as before): loading screen, add element (pop-in),
  draw with slider sizes, upload a PNG and a JPEG, remove background on a photo, download
  (confetti), phone layout. No console errors.
- `npm test`, `npm run build`, `npm run lint` pass before each commit.

## Left to the builder

Exact animation timings and easing, icon drawings within the rules above, mascot animation
details, background doodle placement, exact panel widths, phone bottom-sheet behavior.
